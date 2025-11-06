import { google } from 'googleapis';
import { Readable } from 'stream';

let driveClient: ReturnType<typeof google.drive> | null = null;

/**
 * Initialize Google Drive API client with service account credentials
 */
export function initializeDriveClient() {
  if (driveClient) return driveClient;

  const serviceAccountKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  if (!serviceAccountKey) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_KEY environment variable is not set');
  }

  try {
    const credentials = JSON.parse(serviceAccountKey);
    
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/drive'],
    });

    driveClient = google.drive({ version: 'v3', auth });
    return driveClient;
  } catch (error) {
    console.error('[Google Drive] Failed to initialize:', error);
    throw new Error('Failed to initialize Google Drive client');
  }
}

/**
 * Get Drive client instance
 */
export function getDriveClient() {
  if (!driveClient) {
    return initializeDriveClient();
  }
  return driveClient;
}

/**
 * List folders within a parent folder
 */
export async function listFolders(parentFolderId: string) {
  const drive = getDriveClient();
  
  try {
    const response = await drive.files.list({
      q: `'${parentFolderId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name, createdTime)',
      orderBy: 'createdTime desc',
    });

    return response.data.files || [];
  } catch (error) {
    console.error('[Google Drive] Failed to list folders:', error);
    throw new Error('Failed to list folders from Google Drive');
  }
}

/**
 * List subfolders within a folder
 */
export async function listSubfolders(folderId: string) {
  return listFolders(folderId);
}

/**
 * Upload file to Google Drive
 */
export async function uploadFileToDrive(
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string,
  folderId: string
) {
  const drive = getDriveClient();

  try {
    const fileMetadata = {
      name: fileName,
      parents: [folderId],
    };

    const media = {
      mimeType,
      body: Readable.from(fileBuffer),
    };

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media,
      fields: 'id, name, webViewLink',
    });

    return response.data;
  } catch (error) {
    console.error('[Google Drive] Failed to upload file:', error);
    throw new Error('Failed to upload file to Google Drive');
  }
}

/**
 * Check if folder exists
 */
export async function folderExists(folderId: string): Promise<boolean> {
  const drive = getDriveClient();

  try {
    await drive.files.get({
      fileId: folderId,
      fields: 'id',
    });
    return true;
  } catch (error) {
    return false;
  }
}
