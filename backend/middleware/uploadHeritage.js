import multer from "multer";
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import '../config/cloudinary.js'; // Ensures cloudinary is configured

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'cultural_heritage',
    allowed_formats: ['jpg', 'png', 'jpeg'],
  },
});
const uploadHeritage = multer({ storage });

export default uploadHeritage;
