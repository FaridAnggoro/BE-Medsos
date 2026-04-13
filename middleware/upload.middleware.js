import multer from "multer";
import path from "path";

// penyimpanan sementara di memory ram
const storage = multer.memoryStorage();

// file filter
const fileFilter = (req, file, cb) => {
  // ekstensi
  const ext = path.extname(file.originalname).toLowerCase();
  if ((ext !== ".jpg", ext !== ".jpeg", ext !== ".png")) {
    // callback error
    return cb(
      new Error("Format file gambar hanya diperbolehkan (.jpg, .jpeg, .png)"),
    );
  }
  // callback berhasil
  cb(null, true);
};

// upload
const upload = multer({ storage, fileFilter });

export default upload;
