import Course from "../models/courseModel.js";
import Enrollment from "../models/enrollmentModel.js";
import User from "../models/userModel.js";

export const getAnalyitcsData = async () => {
    const totalUser = await User.countDocuments();
    const totalCourse = await Course.countDocuments();

    const salesData = await Enrollment.aggregate([
        {
            $group: {
                _id: null,
                totalEnrollments: { $sum: 1 },
                totalRevenue: { $sum: "$amountPaid" }
            }
        }
    ]);

    const {
        totalEnrollments = 0,
        totalRevenue = 0
    } = salesData[0] || {};

    return {
        users: totalUser,
        courses: totalCourse,
        totalEnrollments,
        totalRevenue
    };
};

export const getAnalyticsDataController = async (req, res) => {
    try {
        const data = await getAnalyitcsData();
        return res.status(200).json({ success: true, ...data });
    } catch (error) {
        console.error("getAnalyticsDataController error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const dailyEnrollmentData = async (startDate, endDate) => {
    try {
        const dailyData = await Enrollment.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lte: endDate
                    }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
                    },
                    enrollments: { $sum: 1 },
                    revenue: { $sum: "$amountPaid" }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const dateArray = getDatesInRange(startDate, endDate);

        return dateArray.map((date) => {
            const found = dailyData.find((item) => item._id === date);
            return {
                date,
                enrollments: found?.enrollments || 0,
                revenue: found?.revenue || 0
            };
        });
    } catch (error) {
        console.error("dailyEnrollmentData error:", error);
        return [];
    }
};

function getDatesInRange(startDate, endDate) {
    const dates = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
        dates.push(currentDate.toISOString().split("T")[0]);
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;
}

export const getDailyAnalytcController = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: "startDate and endDate are required"
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        const data = await dailyEnrollmentData(start, end);

        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("getDailyAnalytcController error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};
