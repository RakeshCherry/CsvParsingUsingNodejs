const BoxSDK = require('box-node-sdk');
const axios = require('axios');

// Initialize Box SDK with your credentials
const sdk = new BoxSDK({
  clientID: process.env.BOX_CLIENT_ID,
  clientSecret: process.env.BOX_CLIENT_SECRET
});
const client = sdk.getAppAuthClient('enterprise', process.env.BOX_ENTERPRISE_ID);

// Folder ID for the target Box folder
const BOX_FOLDER_ID = process.env.BOX_FOLDER_ID;

// List files in the Box folder
async function getBoxFiles() {
  const items = await client.folders.getItems(BOX_FOLDER_ID, { fields: 'id,name,created_at' });
  // Filter for CSV files
  return items.entries.filter(item => item.name.endsWith('.csv')).map(item => ({
    id: item.id,
    name: item.name,
    created_at: item.created_at
  }));
}

// Download file content from Box
async function downloadBoxFile(fileId) {
  // Get download URL
  const fileInfo = await client.files.get(fileId, { fields: 'download_url' });
  const url = fileInfo.download_url;
  // Download file using axios
  const response = await axios.get(url, { responseType: 'text' });
  return response.data;
}

module.exports = { getBoxFiles, downloadBoxFile };