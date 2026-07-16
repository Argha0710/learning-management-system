import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { generateCertificate } from "../controllers/certificateController.js";

const certificateRoute = express.Router();

certificateRoute.get("/:courseId", authenticate, generateCertificate);

export default certificateRoute;
