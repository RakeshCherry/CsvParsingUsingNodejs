const { parse } = require('csv-parse/sync');

// Define mandatory columns and their expected types
const mandatoryColumns = [
  { name: 'record_date', type: 'date' },
  { name: 'part_number', type: 'string' },
  { name: 'quantity', type: 'int' },
  { name: 'adjustment_reason', type: 'string' }
];

// Helper to check date format (YYYY-MM-DD or ISO)
function isValidDate(value) {
  return !isNaN(Date.parse(value));
}

// Main validation function
function validateCsvFile(csvContent) {
  let errors = [];
  let records = [];

  try {
    // Parse CSV
    records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    // Check mandatory columns
    const header = records.length > 0 ? Object.keys(records[0]) : [];
    mandatoryColumns.forEach(col => {
      if (!header.includes(col.name)) {
        errors.push(`Missing mandatory column: ${col.name}`);
      }
    });

    // Validate each record
    records.forEach((row, idx) => {
      mandatoryColumns.forEach(col => {
        const value = row[col.name];
        if (value === undefined || value === '') {
          errors.push(`Row ${idx + 2}: Missing value for ${col.name}`);
        } else if (col.type === 'int' && isNaN(parseInt(value))) {
          errors.push(`Row ${idx + 2}: Invalid integer for ${col.name}`);
        } else if (col.type === 'date' && !isValidDate(value)) {
          errors.push(`Row ${idx + 2}: Invalid date for ${col.name}`);
        }
      });
    });
  } catch (err) {
    errors.push(`CSV parsing error: ${err.message}`);
  }

  return {
    isValid: errors.length === 0,
    records,
    errors
  };
}

module.exports = { validateCsvFile };