import AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';

const s3 = new AWS.S3({
  endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
  accessKeyId: process.env.S3_ACCESS_KEY,
  secretAccessKey: process.env.S3_SECRET_KEY,
  s3ForcePathStyle: true,
  signatureVersion: 'v4'
});

export async function uploadToStorage(buffer, prefix) {
  const key = `${prefix}/${uuidv4()}.png`;
  
  await s3.putObject({
    Bucket: process.env.S3_BUCKET || 'presentations',
    Key: key,
    Body: buffer,
    ContentType: 'image/png'
  }).promise();
  
  // Return presigned URL valid for 1 hour
  return s3.getSignedUrl('getObject', {
    Bucket: process.env.S3_BUCKET || 'presentations',
    Key: key,
    Expires: 3600
  });
}
