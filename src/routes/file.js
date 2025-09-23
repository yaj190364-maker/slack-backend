const express = require('express')
const router = express.Router()

const { upload } = require('../utils/fileUpload');
const fileController = require('../controllers/fileController');

console.log(111);
router.post('/upload', upload.any(), fileController.upload);
router.get('/download/:id', fileController.download);

router.use((err, req, res, next) => {
    if (err) return res.status(400).json({ message: err.message });
    next();
});

module.exports = router;