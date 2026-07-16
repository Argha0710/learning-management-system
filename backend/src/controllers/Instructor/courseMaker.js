import Course from "../../models/courseModel.js";
import Module from "../../models/moduleModel.js";
import Lesson from "../../models/lessonModel.js";
import {uploadToCloudinary} from "../../utils/uploadToCloudinary.js";
import {CLOUDINARY_FOLDER} from "../../utils/cloudinaryFolder.js";


// Controller to create a new Course
export const createCourse =async(req , res)=>{
    try {
        const {title, description, amount,} = req.body;

        if(!title || !description || !amount){
            return res.status(400).json({
                success: false,
                message:"Please provide all the details"
            })
        }

        if(!req.file){
            return res.status(400).json({
                success: false,
                message:"Thumbnail image is required"
            })
        }

        const thumbnail = await uploadToCloudinary(req.file.buffer,CLOUDINARY_FOLDER.THUMBNAIL);
        const course = await Course.create({title, description, amount, instructor: req.user?.id,thumbnail: {url: thumbnail.secure_url,publicId: thumbnail.public_id}

        });

        return res.status(201).json({
            success: true,
            message:"Course Created Successfully",
            course
        })

    } catch (error) {
        console.error(error);
        res.status(500).json({success: false, message: "Internal server error"});
    }
}

// Controller to create a new module for a specific Course
export const createModule = async (req, res) => {
    try{
        const { courseId } = req.params;
        const { title } = req.body;

        if (!courseId || !title) {
            return res.status(400).json({
                success: false,
                message: "Course ID and title are required."
            });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized: You do not own this course."
            });
        }

        const module = await Module.create({
            title,
            course: courseId
        });

        course.modules.push(module._id);
        await course.save();

        return res.status(201).json({
            success: true,
            message: "Module created successfully.",
            module
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({success: false, message: "Internal server error"});
    }

    
}

// Controller to create a new Leeson for a specific Module
export const createLesson = async(req,res)=>{
    try {
        const { moduleId } = req.params;
        const { title, type } = req.body;

        if (!moduleId || !title || !type) {
            return res.status(400).json({
            success: false,
            message: "Please provide all required fields."
        });
        }

        const module = await Module.findById(moduleId);

        if (!module) {
            return res.status(404).json({
                success: false,
                message: "Module not found."
            });
        }

        const videoFile = req.files?.video?.[0];
        const pdfFile = req.files?.pdf?.[0];

        let content = {};

        if (type === "video") {
            if (!videoFile) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload a video."
                });
            }

            const uploadedVideo = await uploadToCloudinary(videoFile.buffer, CLOUDINARY_FOLDER.VIDEO, "video");

            content = {url: uploadedVideo.secure_url, publicId: uploadedVideo.public_id};

        }

        else if (type === "pdf") {
            if (!pdfFile) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload a PDF."
                });

            }

            const uploadedPdf = await uploadToCloudinary(pdfFile.buffer, CLOUDINARY_FOLDER.DOCUMENT, "raw");

            content = {url: uploadedPdf.secure_url, publicId: uploadedPdf.public_id};

        }


        const lesson = await Lesson.create({module: moduleId, title, type, content});

        module.lessons.push(lesson._id);
        await module.save();    

        return res.status(201).json({
            success: true,
            message: "Lesson created successfully.",
            lesson
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({success: false, message: "Internal server error"});
    }
}


