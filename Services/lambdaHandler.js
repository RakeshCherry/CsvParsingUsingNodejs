require('dotenv').config();
const { getBoxFiles, downloadBoxFile } = require('./boxApi');
const { validateCsvFile } = require('./csvValidator');
const { insertAuditLog, insertManualAdjustmentData, getProcessedFiles } = require('./db');
const { uploadToS3 } = require('./s3');
const { sendNotificationEmail } = require('./email');

exports.handler = async (event) => {
  // 1. Fetch file list from Box
  const boxFiles = await getBoxFiles();

  // 2. Get already processed files from Audit table
  const processedFiles = await getProcessedFiles();

  // 3. Filter new/unprocessed files
  const newFiles = boxFiles.filter(file => !processedFiles.includes(file.name));

  for (const file of newFiles) {
    try {
      // 4. Download file from Box
      const csvContent = await downloadBoxFile(file.id);

      // 5. Validate CSV
      const { isValid, records, errors } = validateCsvFile(csvContent);

      if (!isValid) {
        // 6a. Update audit log as failed
        await insertAuditLog(file.name, 'Failed', errors.join('; '));
        // 6b. Send failure email
        await sendNotificationEmail('failure', file.name, errors);
        continue;
      }

      // 7. Insert validated data into Manual Adjustment Raw Data table
      await insertManualAdjustmentData(file.name, records);

      // 8. Upload processed file to S3
      const s3Location = await uploadToS3(file.name, csvContent);

      // 9. Update audit log as processed
      await insertAuditLog(file.name, 'Processed', null, s3Location);

      // 10. Send success email
      await sendNotificationEmail('success', file.name, records.length);

    } catch (err) {
      // Handle unexpected errors
      await insertAuditLog(file.name, 'Failed', err.message);
      await sendNotificationEmail('failure', file.name, [err.message]);
    }
  }
};