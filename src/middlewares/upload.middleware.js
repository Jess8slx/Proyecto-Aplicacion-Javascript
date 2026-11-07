const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const carpetaUploads = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(carpetaUploads, { recursive: true });

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, carpetaUploads),
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `${crypto.randomUUID()}${extension}`);
    }
});

function filtroImagenes(req, file, cb) {
    if (!TIPOS_PERMITIDOS.includes(file.mimetype)) {
        const error = new Error('Solo se permiten imágenes JPG, PNG o WEBP');
        error.statusCode = 400;
        return cb(error);
    }
    cb(null, true);
}

const upload = multer({
    storage,
    fileFilter: filtroImagenes,
    limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = { upload };