import express from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import { createCourse, createModule, createLesson } from "../controllers/courseMaker.js";
import { thumbnailUpload } from '../middleware/thumbnailUpload.js'
import { lessonUpload } from "../middleware/lessonUpload.js";


const instructorRoute = express.Router()


instructorRoute.post('/createCourse', authenticate,  authorize("instructor"), thumbnailUpload.single("thumbnail"), createCourse)
instructorRoute.post('/courses/:courseId/createModule', authenticate, authorize("instructor"), createModule)
instructorRoute.post('/modules/:moduleId/createLesson', authenticate, authorize("instructor"), lessonUpload.fields([{ name: "video", maxCount: 1 },{ name: "pdf", maxCount: 1 }]), createLesson)



instructorRoute.get('/getModule/:id', getSingleCourseModule)
instructorRoute.get('/comment/:id', getComment)

export default instructorRoute

