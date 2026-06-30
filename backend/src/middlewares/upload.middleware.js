const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

const UPLOAD_PATH = process.env.UPLOAD_PATH || 'src/uploads';
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024; // 5MB

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

const ensureUploadDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const createStorage = (subdir = 'general') => {
  const uploadDir = path.join(UPLOAD_PATH, subdir);
  ensureUploadDir(uploadDir);

  return multer.diskStorage({
    destination: (req, file, cb) => {
      ensureUploadDir(uploadDir);
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const filename = `${uuidv4()}-${Date.now()}${ext}`;
      cb(null, filename);
    },
  });
};

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ALLOWED_MIME_TYPES.includes(file.mimetype) && ALLOWED_EXTENSIONS.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP'), false);
  }
};

const createUpload = (subdir = 'general') =>
  multer({
    storage: createStorage(subdir),
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE },
  });

// Pre-configured upload instances
const uploadFood = createUpload('foods');
const uploadRestaurant = createUpload('restaurants');
const uploadBanner = createUpload('banners');
const uploadReview = createUpload('reviews');
const uploadAvatar = createUpload('avatars');

const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Ukuran file terlalu besar. Maksimal 5 MB',
        error_code: 'ERR_VALIDATION',
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message,
      error_code: 'ERR_VALIDATION',
    });
  }
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
      error_code: 'ERR_VALIDATION',
    });
  }
  next();
};

const getImageUrl = (req, filePath) => {
  if (!filePath) return null;
  const relativePath = filePath.replace(/\\/g, '/').replace(UPLOAD_PATH + '/', '');
  return `${process.env.BASE_URL}/uploads/${relativePath}`;
};

module.exports = {
  uploadFood,
  uploadRestaurant,
  uploadBanner,
  uploadReview,
  uploadAvatar,
  createUpload,
  handleMulterError,
  getImageUrl,
};
