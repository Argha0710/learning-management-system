import  Course from "../../models/courseModel.js";
import Enrollment from "../../models/enrollmentModel.js";


// Controller to get all courses of an instructor
export const getInstructorCourses = async (req, res) => {
    try {
        const instructorId = req.user.id;

        const courses = await Course.find({
            instructor: instructorId
        })
        .select("title description thumbnail amount createdAt")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: courses.length,
            courses
        });

    } catch (error) {
        console.error("Error fetching instructor courses:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Controller to get detailed information of a specific course of an instructor
export const getInstructorCourseDetails = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findOne({
            _id: courseId,
            instructor: req.user.id
        })
        .populate({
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

        return res.status(200).json({
            success: true,
            course
        });

    } catch (error) {
        console.error("Error fetching course details:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

// Controller to get instructor dashboard statistics
export const getInstructorDashboard = async (req, res) => {
    try {
        const instructorId = req.user.id;

        // Get all instructor courses
        const courses = await Course.find({
            instructor: instructorId
        }).select("_id title");

        const courseIds = courses.map(course => course._id);

        // Total Courses
        const totalCourses = courseIds.length;

        // Total Enrollments
        const totalEnrollments = await Enrollment.countDocuments({
            course: { $in: courseIds }
        });

        // Total Revenue
        const revenue = await Enrollment.aggregate([
            {
                $match: {
                    course: { $in: courseIds }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$amountPaid"
                    }
                }
            }
        ]);

        const totalRevenue = revenue[0]?.totalRevenue || 0;

        // Recent Courses
        const recentCourses = await Course.find({
            instructor: instructorId
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .select("title thumbnail createdAt");

        // Enrollment per Course
        const enrollmentAnalytics = await Enrollment.aggregate([
            {
                $match: {
                    course: { $in: courseIds }
                }
            },
            {
                $group: {
                    _id: "$course",
                    totalStudents: {
                        $sum: 1
                    }
                }
            }
        ]);

        return res.status(200).json({
            success: true,

            statistics: {
                totalCourses,
                totalEnrollments,
                totalRevenue
            },

            analytics: {
                enrollmentAnalytics
            },

            recentCourses
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};