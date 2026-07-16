import mongoose from 'mongoose';
import logger from './logger.js';

export const createIndexes = async () => {
    try {
        const db = mongoose.connection.db;

        await Promise.all([
            db.collection('users').createIndex({ email: 1 }, { unique: true }),
            db.collection('users').createIndex({ role: 1 }),
            db.collection('users').createIndex({ isBanned: 1 }),

            db.collection('courses').createIndex({ instructor: 1 }),
            db.collection('courses').createIndex({ isPublished: 1 }),
            db.collection('courses').createIndex({ category: 1 }),
            db.collection('courses').createIndex({ difficulty: 1 }),
            db.collection('courses').createIndex(
                { title: 'text', description: 'text' },
                { weights: { title: 10, description: 5 } }
            ),

            db.collection('enrollments').createIndex({ student: 1, course: 1 }, { unique: true }),
            db.collection('enrollments').createIndex({ student: 1 }),
            db.collection('enrollments').createIndex({ course: 1 }),
            db.collection('enrollments').createIndex({ paymentStatus: 1 }),
            db.collection('enrollments').createIndex({ createdAt: -1 }),

            db.collection('modules').createIndex({ courseId: 1 }),
            db.collection('lessons').createIndex({ module: 1 }),
            db.collection('lessons').createIndex({ order: 1 }),

            db.collection('comments').createIndex({ moduleId: 1, createdAt: -1 }),
            db.collection('comments').createIndex({ userId: 1 }),

            db.collection('otps').createIndex({ email: 1 }),
            db.collection('resettokens').createIndex({ userId: 1 }),
            db.collection('resettokens').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
        ]);

        logger.info("Database indexes created/verified successfully");
    } catch (error) {
        logger.error("Failed to create indexes:", error);
    }
};
