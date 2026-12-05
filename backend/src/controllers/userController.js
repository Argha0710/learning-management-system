import User from "../models/userModel.js";
import Otp from "../models/otpModel.js";
import ResetToken from "../models/resetTokenModel.js";
import Enrollment from "../models/enrollmentModel.js";
import Article from "../models/articleModel.js";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import cloudinary from "../config/cloudinary.js";
import { sendEmail } from "../utils/sendEmail.js";
import { otpEmailTemplate, welcomeEmailTemplate, passwordResetTemplate, passwordChangedTemplate } from "../utils/emailTemplates.js";

// OTP rate limit tracker: { email: { count, windowStart } }
const otpRateLimits = new Map();
const OTP_MAX_RESENDS = 3;
const OTP_WINDOW_MS = 60 * 60 * 1000; // 1 hour


// Helper: build secure cookie options
const cookieOptions = {
    maxAge: 7 * 24 * 60 * 60 * 1000,                  // B10 FIX: was 1 hour — now 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',      // B9 FIX: only HTTPS in production
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'  // B9 FIX: was missing
};


export const sendOtp = async (req, res) => {
    try {
        const { email, emailId } = req.body;
        const finalEmail = (email || emailId)?.trim().toLowerCase();

        if (!finalEmail) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        // OTP rate limiting: max 3 resends per hour per email
        const now = Date.now();
        const rateLimit = otpRateLimits.get(finalEmail);
        if (rateLimit) {
            if (now - rateLimit.windowStart > OTP_WINDOW_MS) {
                otpRateLimits.set(finalEmail, { count: 1, windowStart: now });
            } else if (rateLimit.count >= OTP_MAX_RESENDS) {
                return res.status(429).json({
                    success: false,
                    message: "Too many OTP requests. Please try again later."
                });
            } else {
                rateLimit.count++;
            }
        } else {
            otpRateLimits.set(finalEmail, { count: 1, windowStart: now });
        }

        const existingUser = await User.findOne({ email: finalEmail });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }

        // Generate 6-digit OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

        // Expire in 10 minutes
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        // Hash OTP before storing — never store plain text
        const otpHash = crypto.createHash('sha256').update(otpCode).digest('hex');

        // Save hashed OTP to DB (upsert if exists)
        await Otp.findOneAndUpdate(
            { email: finalEmail, type: 'registration' },
            { otp: otpHash, expiresAt },
            { upsert: true, new: true }
        );

        // Send OTP Email
        const emailContent = otpEmailTemplate(otpCode, 10);
        const emailResult = await sendEmail(finalEmail, "AetherLMS - Verification Code", emailContent);

        if (!emailResult.success) {
            // Dev/demo fallback: don't block registration when SMTP isn't configured
            if (process.env.NODE_ENV !== 'production') {
                console.warn(`[DEV OTP] Email send failed for ${finalEmail}. OTP: ${otpCode}`);
                return res.status(200).json({
                    success: true,
                    message: "Email delivery unavailable in dev. Use the verification code shown in the backend server logs.",
                    ...(process.env.NODE_ENV !== 'production' ? { devOtp: otpCode } : {})
                });
            }
            return res.status(500).json({
                success: false,
                message: "Failed to send verification email"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Verification code sent to your email successfully"
        });

    } catch (error) {
        console.error('sendOtp error:', error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};


export const register = async (req, res) => {
    try {
        const { fullName, firstName, name, email, emailId, password, role, otp } = req.body;

        const finalEmail = (email || emailId)?.trim().toLowerCase();
        const finalName = fullName || name || firstName;
        const finalRole = (role === 'instructor' || role === 'teacher') ? 'instructor' : 'student';

        if (!finalEmail || !password || !finalName || !otp) {
            return res.status(400).json({
                success: false,
                message: "Please provide all details including the verification code"
            });
        }

        const existingUser = await User.findOne({ email: finalEmail });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }

        // Verify OTP — hash incoming code and compare with stored hash
        const incomingHash = crypto.createHash('sha256').update(otp).digest('hex');
        const otpDoc = await Otp.findOne({ email: finalEmail, type: 'registration' });
        if (!otpDoc || otpDoc.otp !== incomingHash || otpDoc.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired verification code"
            });
        }

        // Delete OTP so it can't be reused
        await Otp.deleteOne({ _id: otpDoc._id });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            fullName: finalName,
            email: finalEmail,
            password: hashedPassword,
            role: finalRole
        });

        // B10 FIX: was expiresIn: 60*60 (1 hour) — now 7 days
        const token = jwt.sign(
            { _id: newUser._id, email: finalEmail, role: finalRole },
            process.env.JWT_KEY,
            { expiresIn: '7d' }
        );

        const reply = {
            fullName: newUser.fullName,
            email: newUser.email,
            _id: newUser._id,
            role: newUser.role,
        };

        // Send Welcome Email asynchronously
        sendEmail(finalEmail, "Welcome to AetherLMS! 🎓", welcomeEmailTemplate(finalName)).catch(err => {
            console.error("Welcome email async send failed:", err);
        });

        res.cookie('token', token, cookieOptions);         // B9 FIX: using secure cookie options
        return res.status(201).json({
            success: true,
            user: reply,
            message: "Account created successfully"
        });

    } catch (error) {
        console.error('Register error:', error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};


export const login = async (req, res) => {
    try {
        const { email, emailId, password } = req.body;
        const finalEmail = email || emailId;

        if (!finalEmail || !password) {
            return res.status(400).json({                  // Status fix: 400 Bad Request (was 401)
                success: false,
                message: "Please provide email and password"
            });
        }

        const userQuery = User.findOne({ email: finalEmail });
        const user = typeof userQuery?.select === 'function'
            ? await userQuery.select('+password')
            : await userQuery;
        if (!user || !user.password) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"    // Generic message - don't reveal if email exists
            });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const reply = {
            fullName: user.fullName,
            email: user.email,
            _id: user._id,
            role: user.role,
        };

        // B10 FIX: was expiresIn: 60*60 (1 hour) — now 7 days
        const token = jwt.sign(
            { _id: user._id, email: finalEmail, role: user.role },
            process.env.JWT_KEY,
            { expiresIn: '7d' }
        );

        res.cookie("token", token, cookieOptions);        // B9 FIX: using secure cookie options
        return res.status(200).json({                     // Status fix: 200 OK for login (was 201)
            success: true,
            user: reply,
            message: "Logged in successfully"
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};


export const logout = async (req, res) => {
    try {
        res.cookie("token", "", {
            maxAge: 0,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
        });
        return res.status(200).json({                     // Status fix: 200 OK (was 201)
            success: true,
            message: "Logged out successfully"
        });
    } catch (error) {
        console.error('Logout error:', error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};


export const getUser = async (req, res) => {
    try {
        const userId = req.user._id;

        // Status fix + B5: .select('-password') to never return password hash
        const user = await User.findById(userId).select('-password');

        if (!user) {
            return res.status(404).json({                 // Status fix: 404 Not Found (was 401)
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({                     // Status fix: 200 OK (was 201)
            success: true,
            user
        });

    } catch (error) {
        console.error('getUser error:', error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};


export const updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const { fullName, email } = req.body;

        // B2 FIX: `updateData` was never declared — was throwing ReferenceError on every call
        const updateData = {};

        if (fullName) {
            updateData.fullName = fullName;
        }
        if (email) {
            updateData.email = email;
        }

        // B2 FIX: photo.path was crashing when no file provided (photo was null)
        // Now properly handles Cloudinary upload from buffer via streamifier
        if (req.file) {
            const streamifier = (await import('streamifier')).default;
            const uploadResult = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    { folder: 'lms/profile-photos', resource_type: 'image' },
                    (error, result) => {
                        if (error) return reject(error);
                        resolve(result);
                    }
                );
                streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
            });
            updateData.profilePhoto = uploadResult.secure_url;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields to update provided"
            });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },                         // B2 FIX: was passing photo.path as the whole update object
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        console.error('updateProfile error:', error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required" });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });

        // Always return 200 to prevent email enumeration
        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account with that email exists, a password reset link has been sent."
            });
        }

        // Generate secure token
        const rawToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Delete any existing reset tokens for this user
        await ResetToken.deleteMany({ userId: user._id });

        // Save hashed token
        await ResetToken.create({
            userId: user._id,
            tokenHash,
            expiresAt
        });

        // Build reset URL
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        const resetUrl = `${clientUrl}/reset-password?token=${rawToken}`;

        // Send email (non-blocking)
        const emailContent = passwordResetTemplate(user.fullName, resetUrl, 60);
        sendEmail(user.email, "AetherLMS — Password Reset Request", emailContent).catch(err => {
            console.error("Password reset email failed:", err);
        });

        return res.status(200).json({
            success: true,
            message: "If an account with that email exists, a password reset link has been sent."
        });

    } catch (error) {
        console.error('forgotPassword error:', error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ success: false, message: "Token and new password are required" });
        }

        // Hash the incoming token to compare with stored hash
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

        const resetDoc = await ResetToken.findOne({
            tokenHash,
            expiresAt: { $gt: new Date() }
        });

        if (!resetDoc) {
            return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
        }

        // Hash new password and update user
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await User.findByIdAndUpdate(resetDoc.userId, { password: hashedPassword });

        // Delete the used token
        await ResetToken.deleteOne({ _id: resetDoc._id });

        // Send confirmation email
        const user = await User.findById(resetDoc.userId);
        if (user) {
            sendEmail(user.email, "AetherLMS — Password Changed", passwordChangedTemplate()).catch(err => {
                console.error("Password changed confirmation email failed:", err);
            });
        }

        return res.status(200).json({
            success: true,
            message: "Password reset successful. You can now log in with your new password."
        });

    } catch (error) {
        console.error('resetPassword error:', error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};


export const changePassword = async (req, res) => {
    try {
        const userId = req.user._id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: "Current and new password are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
        }

        const userQuery = User.findById(userId);
        const user = typeof userQuery?.select === 'function'
            ? await userQuery.select('+password')
            : await userQuery;
        if (!user || !user.password) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "Current password is incorrect" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        sendEmail(user.email, "AetherLMS — Password Changed", passwordChangedTemplate()).catch(err => {
            console.error("Password changed email failed:", err);
        });

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error('changePassword error:', error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        await Enrollment.deleteMany({ student: userId });
        await Article.deleteMany({ author: userId });
        await Otp.deleteMany({ email: user.email });
        await ResetToken.deleteMany({ userId });
        await User.findByIdAndDelete(userId);

        res.clearCookie("token");

        return res.status(200).json({ success: true, message: "Account deleted successfully" });
    } catch (error) {
        console.error('deleteAccount error:', error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};
