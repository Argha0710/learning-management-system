import multer from "multer";

const storage = multer.memoryStorage();

const lessonUpload = multer({

    storage,

    limits: {
        fileSize: 500 * 1024 * 1024,
    },

    fileFilter(req, file, cb) {

        if (
            file.fieldname === "video" &&
            file.mimetype.startsWith("video/")
        ) {
            return cb(null, true);
        }

        if (
            file.fieldname === "pdf" &&
            file.mimetype === "application/pdf"
        ) {
            return cb(null, true);
        }

        cb(new Error("Invalid file type."));
    }

});

export default lessonUpload;