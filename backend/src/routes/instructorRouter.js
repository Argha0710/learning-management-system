import express from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import { createCourse, createModule, createLesson } from "../controllers/Instructor/courseMaker.js";
import { getInstructorCourses, getInstructorCourseDetails } from "../controllers/Instructor/instructorController.js";
import {updateCourse, updateModule, deleteCourse, deleteModule, deleteLesson} from "../controllers/Instructor/courseEditor.js"
import thumbnailUpload from '../middleware/thumbnailUpload.js'
import lessonUpload from "../middleware/lessonUpload.js";


const instructorRoute = express.Router()


// Routes for creating the Course, Module, Lesson
instructorRoute.post('/createCourse', authenticate, authorize("instructor"), thumbnailUpload.single("thumbnail"), createCourse)
instructorRoute.post('/courses/:courseId/createModule', authenticate, authorize("instructor"), createModule)
instructorRoute.post('/modules/:moduleId/createLesson', authenticate, authorize("instructor"), lessonUpload.fields([{ name: "video", maxCount: 1 },{ name: "pdf", maxCount: 1 }]), createLesson)

// Routes for fetching the course details and dashboard info
instructorRoute.get("/my-courses", authenticate, authorize("instructor"), getInstructorCourses);
instructorRoute.get("/my-courses/:courseId", authenticate, authorize("instructor"), getInstructorCourseDetails);
// instructorRoute.get("/dashboard", authenticate, authorize("instructor"), getInstructorDashboard);

// Routes for updating the Course, Module
instructorRoute.put("/courses/:courseId", authenticate, authorize("instructor"), thumbnailUpload.single("thumbnail"), updateCourse);
instructorRoute.put("/modules/:moduleId", authenticate, authorize("instructor"), updateModule);

// Routes for deleting the Course, Module, Lesson
instructorRoute.delete("/courses/:courseId", authenticate, authorize("instructor"), deleteCourse);
instructorRoute.delete("/modules/:moduleId", authenticate, authorize("instructor"), deleteModule);
instructorRoute.delete("/lessons/:lessonId", authenticate, authorize("instructor"), deleteLesson);


// authenticate, authorize("instructor")

// instructorRoute.get('/getModule/:id', getSingleCourseModule)
// instructorRoute.get('/comment/:id', getComment)

export default instructorRoute



