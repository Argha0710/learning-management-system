import express from 'express'
import { authenticate } from '../middleware/authMiddleware.js'
import { upload } from '../middleware/upload.js'
import { getCourses, getCourseDetails, getEnrolledCourses, getLearningPage } from '../controllers/courseController.js'


const courseRoute = express.Router()


courseRoute.get('/', getCourses)
courseRoute.get('/:courseId', getCourseDetails)

courseRoute.get('/my-courses', authenticate, getEnrolledCourses)
courseRoute.get('/my-courses/:courseId', authenticate, getEnrolledCourseDetails)

courseRoute.get('/modules/:moduleId', authenticate, getModuleLessons)
courseRoute.get('/lessons/:lessonId', authenticate, getLessonDetails)







export default courseRoute