import express from "express";
import multer from "multer";
import { getUser, login, logout, register, updateProfile, sendOtp, forgotPassword, resetPassword, changePassword, deleteAccount } from "../controllers/userController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import {
    registerValidationRules,
    loginValidationRules,
    updateProfileValidationRules,
    sendOtpValidationRules,
    validateRequest
} from "../middleware/validationMiddleware.js";

const userRoute = express.Router();

// Memory storage so buffer is available for Cloudinary upload in updateProfile
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter(req, file, cb) {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed."));
        }
    }
});


userRoute.post('/send-otp', sendOtpValidationRules, validateRequest, sendOtp);
userRoute.post('/register', registerValidationRules, validateRequest, register);
userRoute.post('/login', loginValidationRules, validateRequest, login);
userRoute.post('/logout', logout);

// Uncommented: getUser returns current user data (password excluded via .select('-password'))
userRoute.get('/getUser', authenticate, getUser);

// Uncommented: updateProfile now works (B2 fix in userController)
userRoute.patch('/updateProfile', authenticate, upload.single("profilePhoto"), updateProfileValidationRules, validateRequest, updateProfile);

// Password reset flow
userRoute.post('/forgot-password', forgotPassword);
userRoute.post('/reset-password', resetPassword);
userRoute.post('/change-password', authenticate, changePassword);
userRoute.delete('/account', authenticate, deleteAccount);

export default userRoute;