const QRCode = require('qrcode');
const { s3 } = require('../config/aws');
const { v4: uuidv4 } = require('uuid');

/**
 * Generate QR code and upload to S3
 */
const generateAndUploadQR = async (url, tenantId, tableId) => {
  try {
    // Generate QR code as buffer
    const qrBuffer = await QRCode.toBuffer(url, {
      errorCorrectionLevel: 'H',
      type: 'png',
      width: 500,
      margin: 2,
    });

    // Create unique filename
    const filename = `qr-codes/${tenantId}/${tableId}-${uuidv4()}.png`;

    // Upload to S3
    const uploadParams = {
      Bucket: process.env.S3_BUCKET_NAME,
      Key: filename,
      Body: qrBuffer,
      ContentType: 'image/png',
      ACL: 'public-read',
    };

    const result = await s3.upload(uploadParams).promise();
    return result.Location;
  } catch (error) {
    console.error('QR generation error:', error);
    throw new Error('Failed to generate QR code');
  }
};

/**
 * Generate QR code as data URL (for testing without S3)
 */
const generateQRDataURL = async (url) => {
  try {
    return await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'H',
      width: 500,
      margin: 2,
    });
  } catch (error) {
    console.error('QR generation error:', error);
    throw new Error('Failed to generate QR code');
  }
};

module.exports = {
  generateAndUploadQR,
  generateQRDataURL,
};

