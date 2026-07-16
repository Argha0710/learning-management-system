import jwt from "jsonwebtoken";
import User from "../models/userModel.js";


// This code will do authentication
export const authenticate = async (req, res, next) => {
  try {
    const { token } = req.cookies;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const payload = jwt.verify(token, process.env.JWT_KEY);

    if (!payload._id) {
      return res.status(401).json({
        success: false,
        message: "Invalid token"
      });
    }

    const user = await User.findById(payload._id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        message: "Account has been suspended"
      });
    }

    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

//This code will do authorization
export const authorize = (...roles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied"
        });
      }

      next();
    } catch (error) {
      console.error("Authorize Middleware Error:", error);

      return res.status(500).json({
        success: false,
        message: "Authorization failed"
      });
    }
  };
};