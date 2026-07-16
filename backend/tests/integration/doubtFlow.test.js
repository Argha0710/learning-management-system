import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import request from 'supertest';

// ─── Register mocks ────────────────────────────────────────────────────
jest.unstable_mockModule('../../src/models/userModel.js', () => ({
    default: { findOne: jest.fn(), findById: jest.fn(), create: jest.fn() }
}));
jest.unstable_mockModule('../../src/models/courseModel.js', () => ({
    default: { findById: jest.fn() }
}));
jest.unstable_mockModule('../../src/models/enrollmentModel.js', () => ({
    default: { findOne: jest.fn() }
}));
jest.unstable_mockModule('../../src/models/doubtModel.js', () => ({
    default: { create: jest.fn(), find: jest.fn(), findById: jest.fn() }
}));
jest.unstable_mockModule('../../src/utils/sendEmail.js', () => ({
    sendEmail: jest.fn().mockResolvedValue({ success: true }),
    default: jest.fn().mockResolvedValue({ success: true })
}));
jest.unstable_mockModule('../../src/config/logger.js', () => ({
    default: { info: jest.fn(), error: jest.fn(), warn: jest.fn() }
}));
jest.unstable_mockModule('../../src/config/mailer.js', () => ({
    default: { verify: jest.fn() }
}));

// ─── Dynamic imports ───────────────────────────────────────────────────
const { default: Doubt } = await import('../../src/models/doubtModel.js');
const { default: User } = await import('../../src/models/userModel.js');
const { default: Course } = await import('../../src/models/courseModel.js');
const { default: Enrollment } = await import('../../src/models/enrollmentModel.js');
const { sendEmail } = await import('../../src/utils/sendEmail.js');
const express = (await import('express')).default;
const cookieParser = (await import('cookie-parser')).default;
const jwt = (await import('jsonwebtoken')).default;
const { default: doubtRouter } = await import('../../src/routes/doubtRouter.js');

process.env.JWT_KEY = 'test-doubt-key';
process.env.NODE_ENV = 'test';
process.env.CLIENT_URL = 'http://localhost:5173';

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use('/doubts', doubtRouter);
app.use((err, _req, res, _next) => res.status(500).json({ success: false, message: 'Internal server error' }));

const makeToken = (payload) => jwt.sign(payload, process.env.JWT_KEY, { expiresIn: '1h' });

const STUDENT_TOKEN = makeToken({ _id: 's1', email: 's@test.com', role: 'student' });
const INSTRUCTOR_TOKEN = makeToken({ _id: 'i1', email: 'i@test.com', role: 'instructor' });
const STUDENT = { _id: 's1', fullName: 'Student User', email: 's@test.com', role: 'student' };
const INSTRUCTOR = { _id: 'i1', fullName: 'Prof Smith', email: 'i@test.com', role: 'instructor' };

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

const MOCK_DOUBT = {
    _id: 'd1', student: 's1', course: 'c1', lesson: 'l1', timestamp: 42,
    question: 'What is the event loop?', isResolved: false, replies: [],
    save: jest.fn().mockResolvedValue(true),
};

const POPULATED_DOUBT = {
    ...MOCK_DOUBT,
    student: { _id: 's1', fullName: 'Student User' },
    replies: [{ user: { _id: 'i1', fullName: 'Prof Smith', role: 'instructor' }, name: 'Prof Smith (Instructor)', text: 'Great question!' }],
};

describe('Doubt Board Flow', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // Default: User.findById returns valid user based on ID (for authenticate middleware)
        User.findById.mockImplementation((id) => {
            if (id === 'i1') return chainable({ ...INSTRUCTOR, isBanned: false });
            return chainable({ ...STUDENT, isBanned: false });
        });
    });

    // ── Create a doubt ───────────────────────────────────────────────
    describe('POST /doubts — create a doubt', () => {
        it('returns 401 without auth', async () => {
            const res = await request(app).post('/doubts').send({ courseId: 'c1', question: 'Why?' });
            expect(res.statusCode).toBe(401);
        });

        it('returns 400 if courseId or question missing', async () => {
            Enrollment.findOne.mockResolvedValue({ _id: 'e1' });
            const res = await request(app)
                .post('/doubts')
                .set('Cookie', `token=${STUDENT_TOKEN}`)
                .send({ courseId: 'c1' });
            expect(res.statusCode).toBe(400);
        });

        it('returns 400 if question exceeds 2000 characters', async () => {
            Enrollment.findOne.mockResolvedValue({ _id: 'e1' });
            const longQuestion = 'A'.repeat(2001);
            const res = await request(app)
                .post('/doubts')
                .set('Cookie', `token=${STUDENT_TOKEN}`)
                .send({ courseId: 'c1', question: longQuestion });
            expect(res.statusCode).toBe(400);
        });

        it('returns 403 if student is not enrolled', async () => {
            Enrollment.findOne.mockResolvedValue(null);
            const res = await request(app)
                .post('/doubts')
                .set('Cookie', `token=${STUDENT_TOKEN}`)
                .send({ courseId: 'c1', question: 'Why?' });
            expect(res.statusCode).toBe(403);
        });

        it('creates a doubt when student is enrolled', async () => {
            Enrollment.findOne.mockResolvedValue({ _id: 'e1', paymentStatus: 'paid' });
            Doubt.create.mockResolvedValue(MOCK_DOUBT);
            Doubt.findById.mockReturnValue(chainable(POPULATED_DOUBT));

            const res = await request(app)
                .post('/doubts')
                .set('Cookie', `token=${STUDENT_TOKEN}`)
                .send({ courseId: 'c1', lessonId: 'l1', timestamp: 42, question: 'What is the event loop?' });

            expect(res.statusCode).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.doubt.question).toBe('What is the event loop?');
            expect(Doubt.create).toHaveBeenCalledWith(expect.objectContaining({
                student: 's1', course: 'c1', question: 'What is the event loop?',
            }));
        });

        it('allows instructors to post doubts without enrollment check', async () => {
            Enrollment.findOne.mockResolvedValue(null);
            Doubt.create.mockResolvedValue(MOCK_DOUBT);
            Doubt.findById.mockReturnValue(chainable(POPULATED_DOUBT));

            const res = await request(app)
                .post('/doubts')
                .set('Cookie', `token=${INSTRUCTOR_TOKEN}`)
                .send({ courseId: 'c1', question: 'Student asked about X' });

            expect(res.statusCode).toBe(201);
        });
    });

    // ── Get doubts ──────────────────────────────────────────────────
    describe('GET /doubts/:courseId — list doubts', () => {
        it('returns doubts for a specific lesson', async () => {
            Doubt.find.mockReturnValue(chainable([POPULATED_DOUBT]));
            const res = await request(app)
                .get('/doubts/c1/l1')
                .set('Cookie', `token=${STUDENT_TOKEN}`);
            expect(res.statusCode).toBe(200);
            expect(res.body.doubts).toHaveLength(1);
        });

        it('returns doubts for all lessons in a course (no lessonId)', async () => {
            Doubt.find.mockReturnValue(chainable([POPULATED_DOUBT]));
            const res = await request(app)
                .get('/doubts/c1')
                .set('Cookie', `token=${STUDENT_TOKEN}`);
            expect(res.statusCode).toBe(200);
        });
    });

    // ── Reply to a doubt ────────────────────────────────────────────
    describe('POST /doubts/:id/reply — instructor reply + email notification', () => {
        it('returns 401 without auth', async () => {
            const res = await request(app).post('/doubts/d1/reply').send({ text: 'Answer' });
            expect(res.statusCode).toBe(401);
        });

        it('returns 400 if reply text is empty', async () => {
            Doubt.findById.mockResolvedValue(MOCK_DOUBT);
            const res = await request(app)
                .post('/doubts/d1/reply')
                .set('Cookie', `token=${STUDENT_TOKEN}`)
                .send({ text: '' });
            expect(res.statusCode).toBe(400);
        });

        it('returns 404 if doubt not found', async () => {
            Doubt.findById.mockResolvedValue(null);
            const res = await request(app)
                .post('/doubts/d1/reply')
                .set('Cookie', `token=${STUDENT_TOKEN}`)
                .send({ text: 'Answer' });
            expect(res.statusCode).toBe(404);
        });

        it('saves reply and sends email notification when instructor replies', async () => {
            const doubtInstance = { ...MOCK_DOUBT, replies: [], save: jest.fn().mockResolvedValue(true) };
            Doubt.findById
                .mockResolvedValueOnce(doubtInstance)
                .mockReturnValueOnce(chainable(POPULATED_DOUBT));
            // beforeEach mockImplementation handles User.findById for both auth (instructor) and email lookup (student)
            Course.findById.mockReturnValue(chainable({ _id: 'c1', title: 'MERN Bootcamp' }));

            const res = await request(app)
                .post('/doubts/d1/reply')
                .set('Cookie', `token=${INSTRUCTOR_TOKEN}`)
                .send({ text: 'The event loop is...' });

            expect(res.statusCode).toBe(200);
            expect(doubtInstance.save).toHaveBeenCalled();
            expect(doubtInstance.replies).toHaveLength(1);
            expect(doubtInstance.replies[0].name).toBe('Prof Smith (Instructor)');
            expect(sendEmail).toHaveBeenCalledWith(
                's@test.com',
                expect.stringContaining('MERN Bootcamp'),
                expect.anything()
            );
        });

        it('does NOT send email when a student replies to their own doubt', async () => {
            const doubtInstance = { ...MOCK_DOUBT, replies: [], save: jest.fn().mockResolvedValue(true) };
            Doubt.findById
                .mockResolvedValueOnce(doubtInstance)
                .mockReturnValueOnce(chainable(POPULATED_DOUBT));

            const res = await request(app)
                .post('/doubts/d1/reply')
                .set('Cookie', `token=${STUDENT_TOKEN}`)
                .send({ text: 'Follow up question' });

            expect(res.statusCode).toBe(200);
            expect(sendEmail).not.toHaveBeenCalled();
        });
    });

    // ── Resolve a doubt ─────────────────────────────────────────────
    describe('PATCH /doubts/:id/resolve — toggle resolved', () => {
        it('toggles isResolved from false to true', async () => {
            const doubtInstance = { ...MOCK_DOUBT, isResolved: false, save: jest.fn().mockResolvedValue(true) };
            Doubt.findById.mockResolvedValue(doubtInstance);

            const res = await request(app)
                .patch('/doubts/d1/resolve')
                .set('Cookie', `token=${INSTRUCTOR_TOKEN}`);

            expect(res.statusCode).toBe(200);
            expect(doubtInstance.isResolved).toBe(true);
            expect(doubtInstance.save).toHaveBeenCalled();
        });

        it('returns 404 if doubt not found', async () => {
            Doubt.findById.mockResolvedValue(null);
            const res = await request(app)
                .patch('/doubts/d1/resolve')
                .set('Cookie', `token=${INSTRUCTOR_TOKEN}`);
            expect(res.statusCode).toBe(404);
        });
    });
});
