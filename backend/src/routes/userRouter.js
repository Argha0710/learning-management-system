import express from "express";
import { getUser, login, logout, register, updateProfile } from "../controllers/userController.js";
// import { protectRoute } from "../middleware/authMiddleware.js";


const userRoute = express.Router()


userRoute.post('/register', register)
userRoute.post('/login', login)
userRoute.post('/logout', logout)
// userRoute.get('/getUser',protectRoute, getUser)
// userRoute.post('/updateProfile', protectRoute, thumbnailUpload.single("profilePhoto"), updateProfile)

export default userRoute