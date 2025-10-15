const AWS = require('aws-sdk');

// Configure AWS S3 using environment variables
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

// S3 bucket name from environment
const BUCKET_NAME = process.env.S3_BUCKET_NAME;

// Upload file to S3
async function uploadToS3(fileName, fileContent) {
  // Use a folder structure like: manual-adjustments/YYYY-MM-DD/fileName
  const dateFolder = new Date().toISOString().slice(0, 10);
  const key = `manual-adjustments/${dateFolder}/${fileName}`;

  const params = {
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileContent,
    ContentType: 'text/csv'
  };

  await s3.putObject(params).promise();
  return `s3://${BUCKET_NAME}/${key}`;
}

module.exports = { uploadToS3 };