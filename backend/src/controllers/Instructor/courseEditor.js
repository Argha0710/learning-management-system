import cloudinary from "../../config/cloudinary.js";
import Course from "../../models/courseModel.js";
import Module from "../../models/moduleModel.js";
import Lesson from "../../models/lessonModel.js";
import Enrollment from "../../models/enrollmentModel.js";


// Controller to update Course info
export const updateCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { title, description, amount } = req.body;

        const course = await Course.findOne({
            _id: courseId,
            instructor: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }

        if (title) course.title = title;
        if (description) course.description = description;
        if (amount) course.amount = amount;

        if (req.file) {
            if (course.thumbnail?.publicId) {
                await cloudinary.uploader.destroy(course.thumbnail.publicId, { resource_type: "image" }).catch(() => {});
            }
            course.thumbnail = {
                url: req.file.path,
                publicId: req.file.filename
            };
        }

        await course.save();

        return res.status(200).json({
            success: true,
            message: "Course updated successfully.",
            course
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Controller to update Module info of a particular Course
export const updateModule = async (req, res) => {
    try {

        const { moduleId } = req.params;
        const { title } = req.body;

        const module = await Module.findById(moduleId)
            .populate("course");

        if (!module) {
            return res.status(404).json({
                success: false,
                message: "Module not found."
            });
        }

        if (
            module.course.instructor.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized."
            });
        }

        module.title = title || module.title;

        await module.save();

        return res.json({
            success: true,
            module
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }
};

// Controller to delete entire Course
export const deleteCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findOne({
            _id: courseId,
            instructor: req.user.id
        }).populate({
            path: "modules",
            populate: {
                path: "lessons"
            }
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found."
            });
        }


        if (course.thumbnail?.publicId) {
            await cloudinary.uploader.destroy(
                course.thumbnail.publicId,
                {
                    resource_type: "image"
                }
            );
        }

  
        for (const module of course.modules) {
            for (const lesson of module.lessons) {

                if (lesson.content?.publicId) {
                    await cloudinary.uploader.destroy(
                        lesson.content.publicId,
                        {
                            resource_type:
                                lesson.type === "video"
                                    ? "video"
                                    : "raw"
                        }
                    );
                }
            }
        }

  
        const moduleIds = course.modules.map(module => module._id);

        await Lesson.deleteMany({module: { $in: moduleIds }});
        await Module.deleteMany({course: courseId});
        await Enrollment.deleteMany({course: courseId});
        await Course.findByIdAndDelete(courseId);

        return res.status(200).json({
            success: true,
            message: "Course deleted successfully."
        });

    } catch (error) {
        console.error("Error deleting course:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Controller to delete a particular Module
export const deleteModule = async (req, res) => {
    try {

        const { moduleId } = req.params;

        const module = await Module.findById(moduleId).populate("course");

        if (!module) {
            return res.status(404).json({
                success: false,
                message: "Module not found."
            });
        }

        // Fix S9/Phase 2 check: Ensure the instructor owns the course this module belongs to
        if (!module.course || module.course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized."
            });
        }

        await Lesson.deleteMany({
            _id: {
                $in: module.lessons
            }
        });

        await Course.findByIdAndUpdate(
            module.course._id,
            {
                $pull: {
                    modules: module._id
                }
            }
        );

        await Module.findByIdAndDelete(moduleId);

        return res.json({
            success: true,
            message: "Module deleted successfully."
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }
};

// Controller to delete a particular Lesson
export const deleteLesson = async (req, res) => {
    try {
        const { lessonId } = req.params;

        const lesson = await Lesson.findById(lessonId)
            .populate({
                path: "module",
                populate: {
                    path: "course"
                }
            });

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Lesson not found."
            });
        }

        // Ensure the lesson belongs to the logged-in instructor
        if (lesson.module.course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized."
            });
        }

        // Delete file from Cloudinary
        if (lesson.content?.publicId) {
            await cloudinary.uploader.destroy(
                lesson.content.publicId,
                {
                    resource_type:
                        lesson.type === "video" ? "video" : "raw"
                }
            );
        }

        // Remove lesson reference from module
        lesson.module.lessons.pull(lesson._id);
        await lesson.module.save();

        // Delete lesson document
        await Lesson.findByIdAndDelete(lessonId);

        return res.status(200).json({
            success: true,
            message: "Lesson deleted successfully."
        });

    } catch (error) {
        console.error("Error deleting lesson:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

