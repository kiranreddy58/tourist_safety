import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import { fileURLToPath } from 'url';
import logger from './logger.js';

// Get directory name in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure upload directories exist
const ensureUploadDirs = () => {
  const uploadDirs = [
    path.join(__dirname, '../../public/uploads/documents'),
    path.join(__dirname, '../../public/uploads/selfies'),
    path.join(__dirname, '../../public/uploads/incidents'),
  ];

  uploadDirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      logger.info(`Created upload directory: ${dir}`);
    }
  });
};

// Call this function when the server starts
ensureUploadDirs();

// Configure storage for document uploads
const documentStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../public/uploads/documents'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `doc_${uuidv4()}${ext}`);
  },
});

// Configure storage for selfie uploads
const selfieStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../public/uploads/selfies'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `selfie_${uuidv4()}${ext}`);
  },
});

// Configure storage for incident media
const incidentStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../public/uploads/incidents'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `incident_${Date.now()}_${Math.floor(Math.random() * 1000)}${ext}`);
  },
});

// File filter for document uploads
const documentFileFilter = (req, file, cb) => {
  const filetypes = /jpeg|jpg|png|pdf/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only .jpeg, .jpg, .png, and .pdf files are allowed for documents'));
  }
};

// File filter for image uploads
const imageFileFilter = (req, file, cb) => {
  const filetypes = /jpeg|jpg|png/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png)'));
  }
};

// File filter for media uploads
const mediaFileFilter = (req, file, cb) => {
  const filetypes = /jpeg|jpg|png|gif|mp4|webm|mov|mp3|wav|ogg/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image, video, and audio files are allowed'));
  }
};

// Configure multer uploads
export const uploadDocument = multer({
  storage: documentStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: documentFileFilter,
});

export const uploadSelfie = multer({
  storage: selfieStorage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: imageFileFilter,
});

export const uploadIncidentMedia = multer({
  storage: incidentStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: mediaFileFilter,
});

// Middleware to handle file upload errors
export const handleUploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // A Multer error occurred during file upload
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File too large. Please upload a smaller file.',
      });
    }
    
    return res.status(400).json({
      success: false,
      error: err.message,
    });
  } else if (err) {
    // An unknown error occurred
    return res.status(500).json({
      success: false,
      error: 'Error uploading file. Please try again.',
    });
  }
  
  // No errors, proceed to next middleware
  next();
};

// Function to delete a file
const deleteFile = (filePath) => {
  const fullPath = path.join(__dirname, '../../public', filePath);
  
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
      return true;
    } catch (err) {
      logger.error(`Error deleting file ${filePath}: ${err.message}`);
      return false;
    }
  }
  return false;
};

// Function to delete multiple files
export const deleteFiles = (filePaths) => {
  if (!Array.isArray(filePaths)) {
    filePaths = [filePaths];
  }
  
  const results = filePaths.map(filePath => ({
    path: filePath,
    deleted: deleteFile(filePath),
  }));
  
  return results;
};

// Function to get file URL
export const getFileUrl = (filePath) => {
  if (!filePath) return null;
  
  // In production, you would return a CDN URL or a signed URL
  return `${process.env.APP_URL || 'http://localhost:4000'}${filePath}`;
};

// Function to get file path from URL
export const getFilePathFromUrl = (url) => {
  if (!url) return null;
  
  // Extract the path after the domain
  const baseUrl = process.env.APP_URL || 'http://localhost:4000';
  return url.replace(baseUrl, '');
};
