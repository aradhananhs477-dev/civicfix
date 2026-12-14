const fs = require('fs');
const path = require('path');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadImageFile = async (file) => {
  if (!file) return '';

  if (isCloudinaryConfigured()) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'civicfix-complaints',
        resource_type: 'image',
      });
      // Remove local temp file after successful Cloudinary upload
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      return result.secure_url;
    } catch (err) {
      // Fallback to local file URL if Cloudinary fails
      console.warn('Cloudinary upload failed, falling back to local storage:', err.message);
    }
  }

  const filename = path.basename(file.path);
  return `/uploads/${filename}`;
};

module.exports = {
  uploadImageFile,
};

