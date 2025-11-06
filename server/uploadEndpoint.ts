import express from 'express';
import multer from 'multer';
import { uploadFileToDrive } from './googleDrive';
import * as db from './db';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB per file
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

/**
 * Upload endpoint: POST /api/upload
 * Accepts multipart/form-data with:
 * - token: upload token
 * - files: array of image files
 * - siteName: site name for file naming
 */
router.post('/upload', upload.array('files', 200), async (req, res) => {
  try {
    const { token, siteName } = req.body;
    const files = req.files as Express.Multer.File[];

    if (!token) {
      return res.status(400).json({ error: 'Upload token is required' });
    }

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files provided' });
    }

    if (!siteName) {
      return res.status(400).json({ error: 'Site name is required' });
    }

    // Get upload folder by token
    const uploadFolder = await db.getUploadFolderByToken(token);
    if (!uploadFolder) {
      return res.status(404).json({ error: 'Invalid upload token' });
    }

    // Upload files to Google Drive
    const uploadResults = [];
    const uploadDate = new Date();
    const dateStr = uploadDate.toISOString().split('T')[0].replace(/-/g, '');

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileExtension = file.originalname.split('.').pop() || 'jpg';
      const paddedIndex = String(i + 1).padStart(3, '0');
      const newFileName = `${dateStr}_${siteName}_${paddedIndex}.${fileExtension}`;

      try {
        const driveFile = await uploadFileToDrive(
          file.buffer,
          newFileName,
          file.mimetype,
          uploadFolder.driveFolderId
        );

        if (driveFile.id) {
          // Record upload history
          await db.createUploadHistory({
            uploadFolderId: uploadFolder.id,
            fileName: newFileName,
            driveFileId: driveFile.id,
          });

          uploadResults.push({
            fileName: newFileName,
            driveFileId: driveFile.id,
            success: true,
          });
        }
      } catch (error) {
        console.error(`Failed to upload file ${file.originalname}:`, error);
        uploadResults.push({
          fileName: file.originalname,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    const successCount = uploadResults.filter(r => r.success).length;
    const failCount = uploadResults.filter(r => !r.success).length;

    res.json({
      success: true,
      message: `Uploaded ${successCount} files successfully${failCount > 0 ? `, ${failCount} failed` : ''}`,
      totalFiles: files.length,
      successCount,
      failCount,
      results: uploadResults,
    });
  } catch (error) {
    console.error('[Upload] Error:', error);
    res.status(500).json({
      error: 'Failed to upload files',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
