const { Pool } = require('pg');

// Configure PostgreSQL connection using environment variables
const pool = new Pool({
  host: process.env.PG_HOST,
  port: process.env.PG_PORT,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
  database: process.env.PG_DATABASE
});

// Get list of already processed file names from audit table
async function getProcessedFiles() {
  const res = await pool.query(
    'SELECT file_name FROM parts_manual_adjustment_audit WHERE status = $1',
    ['Processed']
  );
  return res.rows.map(row => row.file_name);
}

// Insert audit log entry
async function insertAuditLog(fileName, status, errorMessage = null, backupLocation = null) {
  await pool.query(
    `INSERT INTO parts_manual_adjustment_audit
      (file_name, uploaded_time, processed_time, status, error_message, backup_location, processed_by)
     VALUES ($1, NOW(), NOW(), $2, $3, $4, $5)`,
    [fileName, status, errorMessage, backupLocation, process.env.PROCESSED_BY || 'lambda']
  );
}

// Insert validated records into manual_adjustment_raw_data table
async function insertManualAdjustmentData(fileName, records) {
  const client = await pool.connect();
  try {
    for (const record of records) {
      await client.query(
        `INSERT INTO manual_adjustment_raw_data
          (file_name, record_date, part_number, quantity, adjustment_reason, processed_by, validation_status, remarks)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          fileName,
          record.record_date,
          record.part_number,
          parseInt(record.quantity),
          record.adjustment_reason,
          process.env.PROCESSED_BY || 'lambda',
          'Processed',
          ''
        ]
      );
    }
  } finally {
    client.release();
  }
}

module.exports = {
  getProcessedFiles,
  insertAuditLog,
  insertManualAdjustmentData
};