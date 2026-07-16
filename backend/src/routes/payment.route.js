import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { createCheckOutSession, verifyPayment } from "../controllers/payment.controller.js";

const paymentRoute = express.Router();

// Create Razorpay order for course checkout
paymentRoute.post("/checkout", authenticate, createCheckOutSession);

// Verify Razorpay payment after frontend completes checkout
paymentRoute.post("/verify", authenticate, verifyPayment);

export default paymentRoute;
