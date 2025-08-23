import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

/**
 * @swagger
 * tags:
 *   name: Upload
 *   description: File upload operations
 */

/**
 * @swagger
 * /api/upload/{type}:
 *   post:
 *     summary: Upload a file (RFP document or response document)
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         schema:
 *           type: string
 *           enum: [rfp, response]
 *         required: true
 *         description: Type of document being uploaded (rfp or response)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: The file to upload (PDF, DOC, DOCX)
 *     responses:
 *       200:
 *         description: File uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 filePath:
 *                   type: string
 *                   description: Path to the uploaded file
 *       400:
 *         description: Bad request (e.g., no file uploaded, invalid file type, invalid upload type)
 *       401:
 *         description: Unauthorized
 *       500:
       *         description: Server error
 */

// Configure storage for Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Determine upload directory based on type
    let uploadPath = 'uploads/';
    if (req.params.type === 'rfp') {
      uploadPath += 'rfp-documents';
    } else if (req.params.type === 'response') {
      uploadPath += 'response-documents';
    } else {
      return cb(new Error('Invalid upload type'), '');
    }
    // Ensure the directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

// Filter to allow only certain file types
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = /pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, and DOCX files are allowed!'));
  }
};

const upload = multer({ storage: storage, fileFilter: fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }).single('file');

export const uploadFile = (req: Request, res: Response) => {
  upload(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    // Return the path where the file is stored
    res.status(200).json({ filePath: `/uploads/${req.params.type}-documents/${req.file.filename}` });
  });
};
