import express from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import {
    getCourses,
    getCourseDetails,
    getEnrolledCourses,
    getEnrolledCourseDetails,
    getModuleLessons,
    getModuleDetails,
    getLessonDetails,
    getComment,
    toggleLessonProgress,
    saveCertificate
} from '../controllers/courseController.js'


const courseRoute = express.Router()

// B5 FIX: Specific named routes MUST come before /:courseId
// Previously, /:courseId was declared first and matched /my-courses as a courseId param

// Public routes
courseRoute.get('/', getCourses)

// Enrolled courses (specific string routes — declared BEFORE /:courseId)
courseRoute.get('/my-courses', authenticate, getEnrolledCourses)
courseRoute.get('/my-courses/:courseId', authenticate, getEnrolledCourseDetails)

// Lesson completion and progress tracking
courseRoute.post('/:courseId/lessons/:lessonId/complete', authenticate, toggleLessonProgress)
courseRoute.post('/:courseId/certificate', authenticate, saveCertificate)

// Module and lesson routes (also before /:courseId)
courseRoute.get('/modules/:moduleId', authenticate, getModuleLessons)
courseRoute.get('/modules/:id/comments', authenticate, getComment)
courseRoute.get('/lessons/:lessonId', authenticate, getLessonDetails)

// Parameterized course route — LAST to avoid swallowing named routes
courseRoute.get('/:courseId', getCourseDetails)


export default courseRoute




