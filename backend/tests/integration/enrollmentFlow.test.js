import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import request from 'supertest';

// ─── Register mocks ────────────────────────────────────────────────────
jest.unstable_mockModule('../../src/models/userModel.js', () => ({
    default: { findOne: jest.fn(), findById: jest.fn(), create: jest.fn() }
}));
jest.unstable_mockModule('../../src/models/courseModel.js', () => ({
    default: { findById: jest.fn(), find: jest.fn(), countDocuments: jest.fn() }
}));
jest.unstable_mockModule('../../src/models/enrollmentModel.js', () => ({
    default: { findOne: jest.fn(), findOneAndUpdate: jest.fn(), find: jest.fn() }
}));
jest.unstable_mockModule('../../src/models/moduleModel.js', () => ({
    default: { findById: jest.fn() }
}));
jest.unstable_mockModule('../../src/models/lessonModel.js', () => ({
    default: { findById: jest.fn() }
}));
jest.unstable_mockModule('razorpay', () => ({
    default: jest.fn(() => ({}))
}));
jest.unstable_mockModule('../../src/utils/sendEmail.js', () => ({
    sendEmail: jest.fn().mockResolvedValue({ success: true }),
    default: jest.fn().mockResolvedValue({ success: true })
}));
jest.unstable_mockModule('../../src/config/logger.js', () => ({
    default: { info: jest.fn(), error: jest.fn(), warn: jest.fn() }
}));
jest.unstable_mockModule('../../src/config/cloudinary.js', () => ({
    default: { uploader: {} }
}));
jest.unstable_mockModule('../../src/config/mailer.js', () => ({
    default: { verify: jest.fn() }
}));

// ─── Dynamic imports ───────────────────────────────────────────────────
const { default: Course } = await import('../../src/models/courseModel.js');
const { default: Enrollment } = await import('../../src/models/enrollmentModel.js');
const { default: User } = await import('../../src/models/userModel.js');
const { sendEmail } = await import('../../src/utils/sendEmail.js');
const express = (await import('express')).default;
const cookieParser = (await import('cookie-parser')).default;
const jwt = (await import('jsonwebtoken')).default;
const { default: courseRouter } = await import('../../src/routes/courseRouter.js');
const { default: paymentRouter } = await import('../../src/routes/payment.route.js');

process.env.JWT_KEY = 'test-enrollment-key';
process.env.NODE_ENV = 'test';
process.env.RAZORPAY_KEY_ID = '';
process.env.RAZORPAY_KEY_SECRET = '';

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use('/courses', courseRouter);
app.use('/payment', paymentRouter);
app.use((err, _req, res, _next) => res.status(500).json({ success: false, message: 'Internal server error' }));

const makeToken = (payload) => jwt.sign(payload, process.env.JWT_KEY, { expiresIn: '1h' });

const STUDENT = { _id: 's1', fullName: 'Student', email: 's@test.com', role: 'student' };
const TOKEN = makeToken({ _id: STUDENT._id, email: STUDENT.email, role: STUDENT.role });

const chainable = (result) => {
    const q = { select: jest.fn().mockReturnValue(result) };
    Object.assign(q, {
        populate: jest.fn().mockReturnValue(q),
        lean: jest.fn().mockReturnValue(q),
        sort: jest.fn().mockReturnValue(q),
        skip: jest.fn().mockReturnValue(q),
        limit: jest.fn().mockReturnValue(q),
    });
    q.then = (resolve, reject) => Promise.resolve(result).then(resolve, reject);
    q.catch = (fn) => Promise.resolve(result).catch(fn);
    return q;
};

const FREE_COURSE = { _id: 'c_free', title: 'Free Course', amount: 0, isPublished: true, instructor: 'inst1' };
const PAID_COURSE = { _id: 'c_paid', title: 'Paid Course', amount: 29.99, isPublished: true, instructor: 'inst2' };

describe('Enrollment Flow', () => {
    beforeEach(() => jest.clearAllMocks());

    describe('GET /courses — course catalog', () => {
        it('returns only published courses', async () => {
            const mockCourses = [{ _id: 'c1', title: 'Course 1', amount: 0, isPublished: true }];
            Course.countDocuments.mockResolvedValue(1);
            Course.find.mockReturnValue(chainable(mockCourses));
            const res = await request(app).get('/courses');
            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
        });
    });

    describe('POST /payment/checkout — free course', () => {
        it('enrolls student immediately in a free course', async () => {
            Course.findById.mockResolvedValue(FREE_COURSE);
            Enrollment.findOne.mockResolvedValue(null);
            Enrollment.findOneAndUpdate.mockResolvedValue({});
            User.findById.mockReturnValue(chainable(STUDENT));

            const res = await request(app)
                .post('/payment/checkout')
                .set('Cookie', `token=${TOKEN}`)
                .send({ courseId: 'c_free' });

            expect(res.statusCode).toBe(200);
            expect(res.body.directEnroll).toBe(true);
            expect(Enrollment.findOneAndUpdate).toHaveBeenCalled();
            expect(sendEmail).toHaveBeenCalled();
        });

        it('rejects if already enrolled in the free course', async () => {
            Course.findById.mockResolvedValue(FREE_COURSE);
            Enrollment.findOne.mockResolvedValue({ _id: 'e1', paymentStatus: 'free' });

            const res = await request(app)
                .post('/payment/checkout')
                .set('Cookie', `token=${TOKEN}`)
                .send({ courseId: 'c_free' });

            expect(res.statusCode).toBe(400);
            expect(res.body.message).toMatch(/already enrolled/i);
        });
    });

    describe('POST /payment/checkout — paid course (sandbox mode)', () => {
        it('auto-enrolls when Razorpay key is not configured', async () => {
            Course.findById.mockResolvedValue(PAID_COURSE);
            Enrollment.findOne.mockResolvedValue(null);
            Enrollment.findOneAndUpdate.mockResolvedValue({});

            const res = await request(app)
                .post('/payment/checkout')
                .set('Cookie', `token=${TOKEN}`)
                .send({ courseId: 'c_paid' });

            expect(res.statusCode).toBe(200);
            expect(res.body.directEnroll).toBe(true);
            expect(res.body.message).toMatch(/sandbox/i);
            expect(Enrollment.findOneAndUpdate).toHaveBeenCalledWith(
                expect.objectContaining({ student: STUDENT._id, course: 'c_paid' }),
                expect.objectContaining({ paymentStatus: 'paid', amountPaid: 29.99 }),
                expect.anything()
            );
        });
    });

    describe('POST /payment/checkout — validation', () => {
        it('returns 400 if courseId is missing', async () => {
            const res = await request(app)
                .post('/payment/checkout')
                .set('Cookie', `token=${TOKEN}`)
                .send({});
            expect(res.statusCode).toBe(400);
        });

        it('returns 404 if course does not exist', async () => {
            Course.findById.mockResolvedValue(null);
            const res = await request(app)
                .post('/payment/checkout')
                .set('Cookie', `token=${TOKEN}`)
                .send({ courseId: 'nonexistent' });
            expect(res.statusCode).toBe(404);
        });

        it('returns 401 without auth token', async () => {
            const res = await request(app)
                .post('/payment/checkout')
                .send({ courseId: 'c_free' });
            expect(res.statusCode).toBe(401);
        });
    });

    describe('GET /courses/my-courses — enrolled list', () => {
        it('returns 401 without auth', async () => {
            const res = await request(app).get('/courses/my-courses');
            expect(res.statusCode).toBe(401);
        });
    });

    describe('POST /courses/:courseId/lessons/:lessonId/complete', () => {
        it('returns 401 without auth', async () => {
            const res = await request(app)
                .post('/courses/c1/lessons/l1/complete');
            expect(res.statusCode).toBe(401);
        });
    });
});
