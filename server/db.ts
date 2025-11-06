import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  siteVisitFolders,
  uploadFolders,
  uploadHistory,
  InsertSiteVisitFolder,
  InsertUploadFolder,
  InsertUploadHistory,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Site Visit Folder Operations
 */
export async function getSiteVisitFolderByDriveId(driveFolderId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(siteVisitFolders)
    .where(eq(siteVisitFolders.driveFolderId, driveFolderId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createSiteVisitFolder(folder: InsertSiteVisitFolder) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db.insert(siteVisitFolders).values(folder);
  return result;
}

export async function getAllSiteVisitFolders() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(siteVisitFolders).orderBy(desc(siteVisitFolders.createdAt));
}

/**
 * Upload Folder Operations
 */
export async function getUploadFolderByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(uploadFolders)
    .where(eq(uploadFolders.uploadToken, token))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUploadFolderByDriveId(driveFolderId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(uploadFolders)
    .where(eq(uploadFolders.driveFolderId, driveFolderId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createUploadFolder(folder: InsertUploadFolder) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db.insert(uploadFolders).values(folder);
  return result;
}

export async function getUploadFoldersBySiteVisit(siteVisitFolderId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(uploadFolders)
    .where(eq(uploadFolders.siteVisitFolderId, siteVisitFolderId))
    .orderBy(desc(uploadFolders.createdAt));
}

/**
 * Upload History Operations
 */
export async function createUploadHistory(history: InsertUploadHistory) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const result = await db.insert(uploadHistory).values(history);
  return result;
}

export async function getUploadHistoryByFolder(uploadFolderId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(uploadHistory)
    .where(eq(uploadHistory.uploadFolderId, uploadFolderId))
    .orderBy(desc(uploadHistory.uploadedAt));
}
