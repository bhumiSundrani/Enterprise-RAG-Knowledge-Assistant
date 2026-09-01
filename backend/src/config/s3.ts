import {DeleteObjectCommand, GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client} from '@aws-sdk/client-s3';
import { env } from './env';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { logger } from '../utils/logger';

const s3Client = new S3Client({
  region: env.S3_BUCKET_REGION,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY
  }
});

export async function getObjectURL(key: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: key
  });
  const url = await getSignedUrl(s3Client, command); // URL expires in 1 hour
  return url
}

export async function putObject(fileName: string, contentType: string, companyName: string): Promise<string> {
    const command = new PutObjectCommand({
        Bucket: env.S3_BUCKET_NAME,
        Key: `${companyName}/${fileName}`,
        ContentType: contentType
    });
    const url = await getSignedUrl(s3Client, command, { expiresIn: 120 }); // URL expires in 1 hour
    return url;
}

export async function listObjects(companyName: string, prefix: string = ''): Promise<(string|undefined)[]> {
    const command = new ListObjectsV2Command({
        Bucket: env.S3_BUCKET_NAME,
        Prefix: `${companyName}/${prefix}`
    });
    const result = await s3Client.send(command);
    return result.Contents?.map(obj => obj.Key) || [];
}

export async function deleteObject(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
        Bucket: env.S3_BUCKET_NAME,
        Key: key
    });
    await s3Client.send(command);
}

export async function getObject(key: string): Promise<Buffer> {
  const command = new GetObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: key,
  });

  const result = await s3Client.send(command);

  if (!result.Body) {
    throw new Error("S3 object has no body");
  }

  const bytes = await result.Body.transformToByteArray();
  return Buffer.from(bytes);
}