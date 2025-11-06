import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Site visit folders from Google Drive
 */
export const siteVisitFolders = mysqlTable("site_visit_folders", {
  id: int("id").autoincrement().primaryKey(),
  driveFolderId: varchar("drive_folder_id", { length: 255 }).notNull().unique(),
  folderName: text("folder_name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type SiteVisitFolder = typeof siteVisitFolders.$inferSelect;
export type InsertSiteVisitFolder = typeof siteVisitFolders.$inferInsert;

/**
 * Subfolders within site visits with unique upload tokens
 */
export const uploadFolders = mysqlTable("upload_folders", {
  id: int("id").autoincrement().primaryKey(),
  siteVisitFolderId: int("site_visit_folder_id").notNull(),
  driveFolderId: varchar("drive_folder_id", { length: 255 }).notNull().unique(),
  folderName: text("folder_name").notNull(),
  uploadToken: varchar("upload_token", { length: 64 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type UploadFolder = typeof uploadFolders.$inferSelect;
export type InsertUploadFolder = typeof uploadFolders.$inferInsert;

/**
 * Upload history tracking
 */
export const uploadHistory = mysqlTable("upload_history", {
  id: int("id").autoincrement().primaryKey(),
  uploadFolderId: int("upload_folder_id").notNull(),
  fileName: text("file_name").notNull(),
  driveFileId: varchar("drive_file_id", { length: 255 }).notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export type UploadHistory = typeof uploadHistory.$inferSelect;
export type InsertUploadHistory = typeof uploadHistory.$inferInsert;