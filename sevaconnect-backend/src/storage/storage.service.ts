import { Injectable } from '@nestjs/common';
import * as streamifier from 'streamifier';
import { v2 as cloudinary } from 'cloudinary';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl, } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class StorageService {
  private s3 = new S3Client({
    endpoint: process.env.STORAGE_ENDPOINT || process.env.R2_ENDPOINT,
    region: 'auto',
    forcePathStyle: true,
    credentials: {
      accessKeyId: (process.env.STORAGE_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID) as string,
      secretAccessKey: (process.env.STORAGE_SECRET_ACCESS_KEY || process.env.R2_SECRET_ACCESS_KEY) as string,
    },
  });

  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadImage(fileBuffer: Buffer, folder: string) {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      throw new Error(
        'Cloudinary credentials are not configured on the server. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the backend .env file.',
      );
    }
    return new Promise((resolve, reject) => {
      console.log(`[StorageService] Uploading image to Cloudinary (folder: ${folder}, size: ${fileBuffer.length} bytes)`);
      const uploadStream = cloudinary.uploader.upload_stream(
        { 
          folder,
          use_filename: false,
          unique_filename: true,
          overwrite: true,
          type: 'upload',
          resource_type: 'auto',
        },
        (err, result) => {
          if (err) {
            console.error('[StorageService] Cloudinary upload error:', err);
            return reject(err);
          }
          console.log('[StorageService] Cloudinary upload success:', result?.secure_url);
          resolve(result);
        }
      );
      
      streamifier.createReadStream(fileBuffer).pipe(uploadStream);
    });
  }

  async deleteImage(url: string) {
    return new Promise((resolve, reject) => {
      try {
        if (!url.includes('cloudinary.com/')) {
          console.log(`[StorageService] URL is not Cloudinary, skipping deletion: ${url}`);
          return resolve({ result: 'skipped' });
        }
        
        // Extract public_id from URL
        // e.g. https://res.cloudinary.com/.../upload/v1234/folder/filename.jpg -> folder/filename
        const uploadIndex = url.indexOf('/upload/');
        if (uploadIndex === -1) return resolve({ result: 'skipped' });
        
        const pathAfterUpload = url.substring(uploadIndex + 8);
        const parts = pathAfterUpload.split('/');
        
        // Remove version if present (e.g. v123456)
        if (parts.length > 0 && parts[0].startsWith('v') && !isNaN(parseInt(parts[0].substring(1)))) {
          parts.shift();
        }
        
        const publicIdWithExt = parts.join('/');
        const lastDotIndex = publicIdWithExt.lastIndexOf('.');
        const publicId = lastDotIndex !== -1 ? publicIdWithExt.substring(0, lastDotIndex) : publicIdWithExt;
        
        console.log(`[StorageService] Deleting image from Cloudinary (publicId: ${publicId})`);
        cloudinary.uploader.destroy(publicId, (err, result) => {
          if (err) {
            console.error('[StorageService] Cloudinary delete error:', err);
            return reject(err);
          }
          console.log('[StorageService] Cloudinary delete success:', result);
          resolve(result);
        });
      } catch (err) {
        reject(err);
      }
    });
  }

  /** Private documents: verification certs, trust deeds. Never public. */
  async uploadDocument(fileBuffer: Buffer, key: string, contentType?: string) {
    await this.s3.send(
      new PutObjectCommand({
        Bucket: process.env.STORAGE_BUCKET || process.env.R2_BUCKET,
        Key: key,
        Body: fileBuffer,
        ContentType: contentType || 'application/octet-stream',
        ContentDisposition: 'inline',
      }),
    );
    return key;
  }

  async getSignedDocumentUrl(key: string, expiresInSeconds = 300, download = false, originalName?: string) {
    let disposition = download ? 'attachment' : 'inline';
    if (download && originalName) {
      disposition = `attachment; filename="${encodeURIComponent(originalName)}"`;
    }
    const command = new GetObjectCommand({ 
      Bucket: process.env.STORAGE_BUCKET || process.env.R2_BUCKET, 
      Key: key,
      ResponseContentDisposition: disposition,
    });
    return getSignedUrl(this.s3, command, { expiresIn: expiresInSeconds });
  }

  async getDocumentStream(key: string) {
    const command = new GetObjectCommand({ 
      Bucket: process.env.STORAGE_BUCKET || process.env.R2_BUCKET, 
      Key: key,
    });
    const response = await this.s3.send(command);
    return response.Body as NodeJS.ReadableStream;
  }
}