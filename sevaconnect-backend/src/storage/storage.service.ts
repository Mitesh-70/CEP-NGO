import { Injectable } from '@nestjs/common';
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

  /** Public images: NGO photos, Problem Statement covers, gallery. */
  async uploadImage(fileBuffer: Buffer, folder: string) {
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder, resource_type: 'image' }, (err, result) =>
          err ? reject(err) : resolve(result),
        )
        .end(fileBuffer);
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