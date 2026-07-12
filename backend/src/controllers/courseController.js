import cloudinary from "../config/cloudinary.js";
import { ENV } from "../config/env.js";
import { Course } from "../models/courseModel.js";
import { GoogleGenerativeAI } from '@google/generative-ai'
import { User } from "../models/user.model.js"; 
import {Modules} from '../models/moduleModel.js'
const genAI = new GoogleGenerativeAI(ENV.GEMINI_API_KEY)
const model = genAI.getGenerativeModel({model:'gemini-2.5-flash'})



export const getCourses = async(req, res)=>{
    try {
        const {search}  = req.query.search?.trim();

        if(!search){
            const courses = await Course.find()

            return res.status(201).json({
                success: true,
                courses
            })
        }

        const mongoQuery={
            $or:[
                {title:{$regex:search, $options:"i"}},
                {description:{$regex:search, $options:"i"}},
            ]
        }

        const courses = await Course.find(mongoQuery).lean()

        return res.status(200).json({
            success:true,
            courses,
            count:courses.length,
            searchTerm:search,
        })


    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


export const getEnrolledCourses = async(req,res)=>{
    try {
        const userId = req.user._id

        const enrollments = await Enrollment.find({student:userId,paymentStatus:"paid"}).populate("course");

        if(!enrollments || enrollments.length === 0){
            return res.status(404).json({
                success: false,
                message:"No purchased course found"
            })
        }

        return res.status(200).json({
            success: true,
            courses: enrollments.map(enrollment => enrollment.course)
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}


export const getModuleDetails = async (req, res) => {

    try {

        const { id: moduleId } = req.params;

        const module = await Module.findById(moduleId)
            .populate("lessons");

        if (!module) {
            return res.status(404).json({
                success: false,
                message: "Module not found"
            });
        }

        return res.status(200).json({
            success: true,
            module
        });

    } catch (error) {

        console.error("getModuleDetails:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    }

};


export const getCourseDetails = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById(courseId)
            .populate("instructor", "fullName profilePhoto")
            .populate("modules");

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        return res.status(200).json({
            success: true,
            course
        });

    } catch (error) {
        console.error("getCourseDetails:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getEnrolledCourseDetails = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user._id;

        // Verify the user is enrolled
        const enrollment = await Enrollment.findOne({
            student: userId,
            course: courseId,
            paymentStatus: "paid"
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You are not enrolled in this course"
            });
        }

        // Fetch complete course for learning page
        const course = await Course.findById(courseId)
            .populate("modules");

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        return res.status(200).json({
            success: true,
            course
        });

    } catch (error) {
        console.error("getEnrolledCourseDetails:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getModuleLessons = async (req, res) => {
    try {
        const { moduleId } = req.params;

        const module = await Module.findById(moduleId)
            .populate({
                path: "lessons",
                options: { sort: { order: 1 } }
            });

        if (!module) {
            return res.status(404).json({
                success: false,
                message: "Module not found"
            });
        }

        return res.status(200).json({
            success: true,
            module
        });

    } catch (error) {
        console.error("getModuleLessons:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getLessonDetails = async (req, res) => {
    try {
        const { lessonId } = req.params;

        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Lesson not found"
            });
        }

        return res.status(200).json({
            success: true,
            lesson
        });

    } catch (error) {
        console.error("getLessonDetails:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const getComment =async(req,res)=>{
    try {
        const moduleId = req.params.id;

        if(!moduleId){
            return res.status(401).json({
                message:"Please provide module Id"
            })
        }


        const moduleComment = await Modules.findById(moduleId).populate({
            path:'comments',
            populate:{
                path:'userId',
                select:'fullName email'
            },

            options:{sort:{createdAt:-1}}
        })

        return res.status(201).json(moduleComment.comments)
    } catch (error) {
        console.log(error , "from get comment")
    }
}