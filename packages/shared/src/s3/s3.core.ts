import {
  S3Client,
  PutObjectCommand,
  PutObjectCommandOutput,
  DeleteObjectsCommandOutput,
  DeleteObjectsCommand,
} from "@aws-sdk/client-s3";

export interface S3Config {
  bucketName: string;
  endpoint: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export class BaseS3Service {
  private s3Client: S3Client;
  private bucketName: string;

  constructor(config: S3Config) {
    this.bucketName = config.bucketName;

    this.s3Client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      forcePathStyle: true,
    });
  }

  async uploadFile(
    key: string,
    fileBuffer: Buffer,
    mimeType: string,
  ): Promise<PutObjectCommandOutput> {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: fileBuffer,
      ContentType: mimeType,
    });

    return this.s3Client.send(command);
  }

  async deleteFiles(
    keys: string[],
  ): Promise<DeleteObjectsCommandOutput | void> {
    if (!keys.length) {
      return;
    }

    const command = new DeleteObjectsCommand({
      Bucket: this.bucketName,
      Delete: {
        Objects: keys.map((key) => ({ Key: key })),
      },
    });

    return this.s3Client.send(command);
  }
}
