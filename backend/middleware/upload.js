import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, '..', 'uploads');

const IMAGE_POLICY = {
  maxSizeBytes: 5 * 1024 * 1024,
  mimeTypes: new Set(['image/jpeg', 'image/png', 'image/webp']),
  extensions: new Set(['.jpg', '.jpeg', '.png', '.webp']),
};

const RESUME_POLICY = {
  maxSizeBytes: 5 * 1024 * 1024,
  mimeTypes: new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ]),
  extensions: new Set(['.pdf', '.doc', '.docx']),
};

const DOCUMENT_POLICY = {
  maxSizeBytes: 10 * 1024 * 1024,
  mimeTypes: new Set(['application/pdf']),
  extensions: new Set(['.pdf']),
};

export const UPLOAD_POLICIES = {
  products: { ...IMAGE_POLICY, visibility: 'public' },
  services: { ...IMAGE_POLICY, visibility: 'public' },
  gallery: { ...IMAGE_POLICY, visibility: 'public' },
  clients: { ...IMAGE_POLICY, visibility: 'public' },
  resumes: { ...RESUME_POLICY, visibility: 'private' },
  documents: { ...DOCUMENT_POLICY, visibility: 'controlled' },
  'company-profile': {
    ...DOCUMENT_POLICY,
    visibility: 'private',
    mimeTypes: new Set(['application/pdf']),
    extensions: new Set(['.pdf']),
  },
};

export const createUploader = (folder = 'documents') => {
  if (!Object.hasOwn(UPLOAD_POLICIES, folder)) {
    throw new Error(`Invalid upload folder: ${folder}`);
  }

  const policy = UPLOAD_POLICIES[folder];
  const destinationDir = path.resolve(UPLOADS_ROOT, folder);

  if (!destinationDir.startsWith(UPLOADS_ROOT + path.sep)) {
    throw new Error(`Resolved upload path escapes uploads root: ${folder}`);
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      fs.mkdirSync(destinationDir, { recursive: true });
      cb(null, destinationDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const base = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 48);
      const uniqueId = crypto.randomUUID();
      cb(null, `${base || 'file'}-${uniqueId}${ext}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    if (!file.originalname || file.originalname.includes('\0')) {
      return cb(new ApiError(400, 'Invalid filename'));
    }

    const ext = path.extname(file.originalname).toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    const isMimeAllowed = policy.mimeTypes.has(mime);
    const isExtAllowed = policy.extensions.has(ext);
    const isGenericMime = !mime || mime === 'application/octet-stream';

    // Allow valid extensions; some browsers send generic/incorrect MIME for .doc files.
    if (!isExtAllowed || (!isMimeAllowed && !isGenericMime)) {
      return cb(
        new ApiError(
          400,
          `Unsupported file type. Allowed extensions: ${[...policy.extensions].join(', ')}`
        )
      );
    }

    return cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: policy.maxSizeBytes,
      files: 5,
    },
  });
};
