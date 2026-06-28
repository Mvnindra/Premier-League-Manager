const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ALLOWED_TYPES = /jpeg|jpg|png|webp/;
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

function buildStorage(subDir) {
  return multer.diskStorage({
    destination(req, file, cb) {
      const dir = path.join(__dirname, '..', 'uploads', subDir);
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename(req, file, cb) {
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${uniqueSuffix}${path.extname(file.originalname).toLowerCase()}`);
    }
  });
}

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase().slice(1);
  if (ALLOWED_TYPES.test(ext) && ALLOWED_TYPES.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, and WebP images are allowed.'), false);
  }
}

const uploadLogo = multer({
  storage: buildStorage('logos'),
  limits: { fileSize: MAX_SIZE },
  fileFilter
}).single('logo');

const uploadPhoto = multer({
  storage: buildStorage('players'),
  limits: { fileSize: MAX_SIZE },
  fileFilter
}).single('photo');

module.exports = { uploadLogo, uploadPhoto };
