const { v2: cloudinary } = require('cloudinary');
const streamifier = require('streamifier');

function uploadToCloudinary(buffer, options) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
            if (err) return reject(err);
            resolve(result);
        });
        streamifier.createReadStream(buffer).pipe(stream);
    });
}

function detectType(mimetype, originalname) {
    if (!mimetype) return 'link';
    if (mimetype.startsWith('video/')) return 'video';
    if (mimetype.startsWith('image/')) return 'image';
    if (mimetype === 'application/pdf') return 'pdf';
    const ext = (originalname || '').split('.').pop().toLowerCase();
    if (['ppt', 'pptx'].includes(ext)) return 'presentation';
    if (['doc', 'docx'].includes(ext)) return 'document';
    return 'file';
}

module.exports = {
    uploadToCloudinary,
    detectType
};
