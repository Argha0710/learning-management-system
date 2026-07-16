import Razorpay from "razorpay";
import crypto from "crypto";
import Course from "../models/courseModel.js";
import Enrollment from "../models/enrollmentModel.js";
import User from "../models/userModel.js";
import { sendEmail } from "../utils/sendEmail.js";
import logger from "../config/logger.js";
import { purchaseConfirmationTemplate, instructorEnrollmentTemplate, enrollmentConfirmationTemplate } from "../utils/emailTemplates.js";

const getRazorpayInstance = () => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || keyId.includes("<your_razorpay_key_id>") || !keySecret || keySecret.includes("<your_razorpay_key_secret>")) {
        throw new Error("Razorpay keys are not configured.");
    }
    return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

export const createCheckOutSession = async (req, res) => {
    try {
        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({ success: false, message: "Please provide courseId" });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }

        const alreadyEnrolled = await Enrollment.findOne({
            student: req.user._id,
            course: courseId,
            paymentStatus: { $in: ["paid", "free"] }
        });

        if (alreadyEnrolled) {
            return res.status(400).json({ success: false, message: "You are already enrolled in this course." });
        }

        // Free courses — direct enrollment
        if (course.amount === 0) {
            await Enrollment.findOneAndUpdate(
                { student: req.user._id, course: courseId },
                {
                    student: req.user._id,
                    course: courseId,
                    paymentStatus: "free",
                    amountPaid: 0,
                    enrolledAt: new Date()
                },
                { upsert: true, new: true }
            );

            try {
                const user = await User.findById(req.user._id).select('fullName email');
                if (user) {
                    sendEmail(user.email, "AetherLMS — You've Been Enrolled!",
                        enrollmentConfirmationTemplate(user.fullName, course.title)
                    ).catch(err => console.error("Enrollment email failed:", err));
                }
            } catch (e) { /* non-blocking */ }

            return res.status(200).json({
                success: true,
                directEnroll: true,
                message: "Successfully enrolled in free course."
            });
        }

        // Sandbox bypass if Razorpay keys not configured
        const razorpayKey = process.env.RAZORPAY_KEY_ID;
        if (!razorpayKey || razorpayKey.includes("<your_razorpay_key_id>") || razorpayKey.trim() === "") {
            await Enrollment.findOneAndUpdate(
                { student: req.user._id, course: courseId },
                {
                    student: req.user._id,
                    course: courseId,
                    paymentStatus: "paid",
                    amountPaid: course.amount,
                    enrolledAt: new Date()
                },
                { upsert: true, new: true }
            );

            return res.status(200).json({
                success: true,
                directEnroll: true,
                message: "Razorpay not configured. Automatically enrolled in Developer Sandbox Mode."
            });
        }

        // Create Razorpay order
        const razorpay = getRazorpayInstance();
        const order = await razorpay.orders.create({
            amount: Math.round(course.amount * 100), // Razorpay expects amount in paise
            currency: "INR",
            receipt: `rcpt_${Date.now()}`,
            notes: {
                courseId: courseId.toString(),
                userId: req.user._id.toString()
            }
        });

        return res.status(200).json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
            courseTitle: course.title,
            courseDescription: course.description?.substring(0, 100) || ""
        });

    } catch (error) {
        console.error("createCheckOutSession error:", error);
        return res.status(500).json({ success: false, message: "Failed to create checkout session" });
    }
};

export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ success: false, message: "Missing payment verification details" });
        }

        // Sandbox bypass: if Razorpay not configured, skip verification
        const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
        if (!razorpayKeySecret || razorpayKeySecret.includes("<your_razorpay_key_secret>")) {
            return res.status(200).json({ success: true, verified: true, sandbox: true });
        }

        // Verify signature
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ success: false, message: "Payment verification failed. Invalid signature." });
        }

        // Extract courseId and userId from order notes
        const razorpay = getRazorpayInstance();
        const order = await razorpay.orders.fetch(razorpay_order_id);
        const { courseId, userId } = order.notes || {};

        if (!userId || !courseId) {
            return res.status(400).json({ success: false, message: "Invalid order metadata" });
        }

        // Verify the user matches
        if (userId !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "User mismatch" });
        }

        const amountPaid = order.amount ? order.amount / 100 : 0;

        // Create enrollment
        await Enrollment.findOneAndUpdate(
            { student: userId, course: courseId },
            {
                student: userId,
                course: courseId,
                stripeSessionId: razorpay_payment_id, // reuse field for payment reference
                paymentStatus: "paid",
                amountPaid: amountPaid,
                enrolledAt: new Date()
            },
            { upsert: true, new: true }
        );

        // Send emails
        try {
            const [student, courseDoc] = await Promise.all([
                User.findById(userId).select('fullName email'),
                Course.findById(courseId).populate('instructor', 'fullName email')
            ]);

            if (student && courseDoc) {
                sendEmail(student.email, "AetherLMS — Payment Confirmed",
                    purchaseConfirmationTemplate(student.fullName, {
                        courseTitle: courseDoc.title,
                        amount: amountPaid,
                        transactionId: razorpay_payment_id
                    })
                ).catch(err => console.error("Purchase confirmation email failed:", err));

                if (courseDoc.instructor) {
                    const instructorShare = Math.round(amountPaid * 0.7);
                    sendEmail(courseDoc.instructor.email, "AetherLMS — New Student Enrolled!",
                        instructorEnrollmentTemplate(courseDoc.instructor.fullName, courseDoc.title, student.fullName, instructorShare)
                    ).catch(err => console.error("Instructor notification email failed:", err));
                }
            }
        } catch (emailErr) {
            console.error("Email notification error:", emailErr);
        }

        logger.info(`Payment verified. User ${userId} enrolled in course ${courseId} via Razorpay.`);

        return res.status(200).json({
            success: true,
            verified: true,
            message: "Payment verified and enrollment created."
        });

    } catch (error) {
        console.error("verifyPayment error:", error);
        return res.status(500).json({ success: false, message: "Payment verification failed" });
    }
};
