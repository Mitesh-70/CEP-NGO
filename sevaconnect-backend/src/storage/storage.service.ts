import { Injectable } from '@nestjs/common';
import * as streamifier from 'streamifier';
import { v2 as cloudinary } from 'cloudinary';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl, } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class StorageService {
  private s3 = new S3Client({
    endpoint: process.env.STORAGE_ENDPOINT,
    region: 'auto',
    credentials: {
      accessKeyId: process.env.STORAGE_ACCESS_KEY_ID!,
      secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY!,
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
          resource_type: 'image',
          use_filename: false,
          unique_filename: true,
          overwrite: true,
          type: 'upload',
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

  /** Private documents: verification certs, trust deeds. Never public. */
  async uploadDocument(fileBuffer: Buffer, key: string) {
    await this.s3.send(
      new PutObjectCommand({
        Bucket: process.env.STORAGE_BUCKET,
        Key: key,
        Body: fileBuffer,
      }),
    );
    return key;
  }

  async getSignedDocumentUrl(key: string, expiresInSeconds = 300) {
    const command = new GetObjectCommand({ Bucket: process.env.STORAGE_BUCKET, Key: key });
    return getSignedUrl(this.s3, command, { expiresIn: expiresInSeconds });
  }
}