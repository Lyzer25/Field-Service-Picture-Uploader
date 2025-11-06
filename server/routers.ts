import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { nanoid } from "nanoid";
import * as db from "./db";
import { listFolders, listSubfolders, uploadFileToDrive } from "./googleDrive";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  folders: router({
    /**
     * Scan Google Drive for new site visit folders
     */
    scan: protectedProcedure
      .input(z.object({
        parentFolderId: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { parentFolderId } = input;

        // Get folders from Drive
        const driveFolders = await listFolders(parentFolderId);
        
        const newFolders = [];
        
        for (const driveFolder of driveFolders) {
          if (!driveFolder.id || !driveFolder.name) continue;

          // Check if folder already exists in database
          const existing = await db.getSiteVisitFolderByDriveId(driveFolder.id);
          if (existing) continue;

          // Create site visit folder
          await db.createSiteVisitFolder({
            driveFolderId: driveFolder.id,
            folderName: driveFolder.name,
          });

          const siteVisitFolder = await db.getSiteVisitFolderByDriveId(driveFolder.id);
          if (!siteVisitFolder) continue;

          // Get subfolders
          const subfolders = await listSubfolders(driveFolder.id);

          // Create upload folders with tokens
          for (const subfolder of subfolders) {
            if (!subfolder.id || !subfolder.name) continue;

            const existingUploadFolder = await db.getUploadFolderByDriveId(subfolder.id);
            if (existingUploadFolder) continue;

            const uploadToken = nanoid(16);
            await db.createUploadFolder({
              siteVisitFolderId: siteVisitFolder.id,
              driveFolderId: subfolder.id,
              folderName: subfolder.name,
              uploadToken,
            });
          }

          newFolders.push({
            id: siteVisitFolder.id,
            name: driveFolder.name,
            subfolderCount: subfolders.length,
          });
        }

        return {
          success: true,
          newFoldersCount: newFolders.length,
          folders: newFolders,
        };
      }),

    /**
     * Get all site visit folders with their upload folders
     */
    list: protectedProcedure.query(async () => {
      const siteVisits = await db.getAllSiteVisitFolders();
      
      const result = await Promise.all(
        siteVisits.map(async (siteVisit) => {
          const uploadFolders = await db.getUploadFoldersBySiteVisit(siteVisit.id);
          return {
            ...siteVisit,
            uploadFolders,
          };
        })
      );

      return result;
    }),

    /**
     * Get upload folder details by token
     */
    getByToken: publicProcedure
      .input(z.object({
        token: z.string(),
      }))
      .query(async ({ input }) => {
        const folder = await db.getUploadFolderByToken(input.token);
        if (!folder) {
          throw new Error('Invalid upload token');
        }

        const siteVisit = await db.getSiteVisitFolderByDriveId(
          (await db.getUploadFoldersBySiteVisit(folder.siteVisitFolderId))[0]?.driveFolderId || ''
        );

        return {
          ...folder,
          siteVisitName: siteVisit?.folderName || 'Unknown',
        };
      }),
  }),

  upload: router({
    /**
     * Upload files to Google Drive
     * Note: This will be called from a custom Express endpoint with multipart/form-data
     */
    history: publicProcedure
      .input(z.object({
        folderId: z.number(),
      }))
      .query(async ({ input }) => {
        return db.getUploadHistoryByFolder(input.folderId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
