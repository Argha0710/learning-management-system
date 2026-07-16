import "dotenv/config";
import cloudinary from "./src/config/cloudinary.js";

const testGif = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

console.log("Testing upload to Cloudinary...");
cloudinary.uploader.upload(testGif, { folder: "test_verification" })
  .then(res => {
    console.log("Upload successful! URL:", res.secure_url);
    console.log("Public ID:", res.public_id);
  })
  .catch(err => {
    console.error("Upload failed with error:");
    console.error(err);
  });
