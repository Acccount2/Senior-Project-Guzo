import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { v2 as cloudinary } from 'cloudinary';
import './cloudinary.js'; // Ensures cloudinary is configured

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: (req, file) => {
    let folder = 'uploads'; // Default folder
    if (req.baseUrl.includes('destinations')) {
      folder = 'destinations';
    } else if (req.baseUrl.includes('tours')) {
      folder = 'tours';
    }
    return {
      folder: folder,
      allowed_formats: ['jpg', 'png', 'jpeg'],
    };
  },
});

export default multer({ storage });