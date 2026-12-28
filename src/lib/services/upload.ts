import path from 'path';
import fs from 'fs/promises';
import { put } from '@vercel/blob';

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export class UploadError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = 'UPLOAD_ERROR') {
    super(message);
    this.name = 'UploadError';
    this.status = status;
    this.code = code;
  }
}

function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function sanitizeStem(rawFilename: string): string {
  const baseName = path.basename(rawFilename, path.extname(rawFilename));
  const sanitized = baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return sanitized || 'image';
}

/**
 * Validates and uploads an image file to Vercel Blob (when configured)
 * or safely saves it to `public/uploads/` in local development.
 */
export async function uploadImage(file: File): Promise<{ url: string }> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new UploadError(
      'Invalid file type. Only JPEG, PNG, and WebP images are allowed.',
      400,
      'INVALID_FILE_TYPE'
    );
  }

  if (file.size <= 0) {
    throw new UploadError('Uploaded file is empty.', 400, 'EMPTY_FILE');
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new UploadError(
      'File exceeds the maximum allowed size of 5 MB.',
      400,
      'FILE_TOO_LARGE'
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!matchesMagicBytes(buffer, file.type)) {
    throw new UploadError(
      'File contents do not match the declared image format.',
      400,
      'INVALID_FILE_CONTENT'
    );
  }

  const filename = `${Date.now()}-${sanitizeStem(file.name)}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${filename}`, buffer, {
      access: 'public',
      contentType: file.type,
      addRandomSuffix: true,
    });
    return { url: blob.url };
  }

  const uploadDir = path.resolve(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });

  const targetPath = path.resolve(uploadDir, path.basename(filename));
  if (!targetPath.startsWith(uploadDir + path.sep)) {
    throw new UploadError('Invalid upload path.', 400, 'INVALID_PATH');
  }

  await fs.writeFile(targetPath, buffer);
  return { url: `/uploads/${filename}` };
}
