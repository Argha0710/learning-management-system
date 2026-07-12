import { Course } from "../models/courseModel.js";
import { Module } from "../models/moduleModel.js";
import { Lesson } from "../models/lessonModel.js";



export const createCourse =async(req , res)=>{
    try {
        const {title, description, amount,} = req.body;
        const instructorId = req.user.id;
        const thumbnail = req.file

        if(!title || !description || !amount){
            return res.status(401).json({
                message:"Please provide all the detail"
            })
        }

        const newCourse = new Course({userId:req.user._id, title, description, thumbnail:thumbnail?.path, amount, instructor:instructorId})
        await newCourse.save()

        return res.status(201).json({
            success: true,
            message:"Course Created Successfully",
            course: newCourse
        })

    } catch (error) {
        console.log(`error from create course. ${error}`)
    }
}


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
        console.log(`error from create module, ${error}`)
    }

    
}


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

        const video = req.files?.video?.[0];
        const pdf = req.files?.pdf?.[0];

        if (type === "video" && !video) {
            return res.status(400).json({
            success: false,
            message: "Please upload a video."
            });
        }

        if (type === "pdf" && !pdf) {
            return res.status(400).json({
            success: false,
            message: "Please upload a PDF."
            });
        }       

        const module = await Module.findById(moduleId);
        if (!module) {
            return res.status(404).json({
                success: false,
                message: "Module not found."
            });
        }

        const uploadedFile = type === "video" ? video : pdf;

        const lessonData = {
        module: moduleId,
        title,
        type,
        content: {
            url: uploadedFile.path,
            publicId: uploadedFile.filename
            }
        };


        const lesson = await Lesson.create(lessonData);

        module.lessons.push(lesson._id);
        await module.save();    

        return res.status(201).json({
            success: true,
            message: "Lesson created successfully.",
            lesson
        });

    } catch (error) {
        console.log(`error from create module, ${error}`)
    }
}


