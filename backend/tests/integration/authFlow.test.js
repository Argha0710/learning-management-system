import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import request from 'supertest';
import crypto from 'crypto';

// ─── Register mocks (ESM-compatible: jest.unstable_mockModule) ─────────
jest.unstable_mockModule('../../src/models/userModel.js', () => ({
    default: { findOne: jest.fn(), findById: jest.fn(), create: jest.fn() }
}));
jest.unstable_mockModule('../../src/models/otpModel.js', () => ({
    default: { findOne: jest.fn(), findOneAndUpdate: jest.fn(), deleteOne: jest.fn(), deleteMany: jest.fn() }
}));
jest.unstable_mockModule('../../src/models/resetTokenModel.js', () => ({
    default: { findOne: jest.fn(), create: jest.fn(), deleteMany: jest.fn(), deleteOne: jest.fn() }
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

// ─── Dynamic imports AFTER mock registration ────────────────────────────
const { default: User } = await import('../../src/models/userModel.js');
const { default: Otp } = await import('../../src/models/otpModel.js');
const { default: ResetToken } = await import('../../src/models/resetTokenModel.js');
const { sendEmail } = await import('../../src/utils/sendEmail.js');
const express = (await import('express')).default;
const cookieParser = (await import('cookie-parser')).default;
const jwt = (await import('jsonwebtoken')).default;

// Import router AFTER mocks — controllers inside will use mocked models
const { default: userRouter } = await import('../../src/routes/userRouter.js');

process.env.JWT_KEY = 'test-jwt-key-for-auth-integration';
process.env.NODE_ENV = 'test';
process.env.CLIENT_URL = 'http://localhost:5173';

// ─── Express test app ──────────────────────────────────────────────────
const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use('/user', userRouter);
app.get('/health', (_, res) => res.json({ status: 'ok' }));
app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON' });
    return res.status(500).json({ success: false, message: 'Internal server error' });
});

// ─── Helpers ───────────────────────────────────────────────────────────
const makeToken = (payload) => jwt.sign(payload, process.env.JWT_KEY, { expiresIn: '1h' });

const chainable = (result) => {
    const stripped = result && typeof result === 'object' ? { ...result } : result;
    const q = {
        select: jest.fn().mockImplementation(function(fields) {
            if (fields && fields.includes('-password') && stripped && stripped.password) {
                const { password, ...rest } = stripped;
                return chainable(rest);
            }
            return chainable(stripped);
        })
    };
    Object.assign(q, { lean: jest.fn().mockReturnValue(q), sort: jest.fn().mockReturnValue(q) });
    q.then = (resolve, reject) => Promise.resolve(stripped).then(resolve, reject);
    q.catch = (fn) => Promise.resolve(stripped).catch(fn);
    return q;
};

const VALID_PASS = 'Test@1234';

// ─── Tests ─────────────────────────────────────────────────────────────
describe('Auth Flow — sendOtp → register → login → getUser → changePassword', () => {
    beforeEach(() => jest.clearAllMocks());

    // ── send-otp ─────────────────────────────────────────────────────
    describe('POST /user/send-otp', () => {
        it('returns 400 if email is missing', async () => {
            const res = await request(app).post('/user/send-otp').send({});
            expect(res.statusCode).toBe(400);
        });

        it('returns 409 if email already exists', async () => {
            User.findOne.mockResolvedValue({ _id: 'u1', email: 'taken@test.com' });
            const res = await request(app).post('/user/send-otp').send({ email: 'taken@test.com' });
            expect(res.statusCode).toBe(409);
            expect(res.body.message).toMatch(/already exists/i);
        });

        it('sends OTP and returns 200 for a new email', async () => {
            User.findOne.mockResolvedValue(null);
            Otp.findOneAndUpdate.mockResolvedValue({});
            const res = await request(app).post('/user/send-otp').send({ email: 'new@test.com' });
            expect(res.statusCode).toBe(200);
            expect(sendEmail).toHaveBeenCalledTimes(1);
            // Verify OTP was stored as a SHA-256 hash (64 hex chars), not plain text
            const storedOtp = Otp.findOneAndUpdate.mock.calls[0][1].otp;
            expect(storedOtp).toMatch(/^[a-f0-9]{64}$/);
        });
    });

    // ── register ─────────────────────────────────────────────────────
    describe('POST /user/register', () => {
        it('returns 400 if required fields are missing', async () => {
            const res = await request(app).post('/user/register').send({ email: 'x@x.com' });
            expect(res.statusCode).toBe(400);
        });

        it('returns 400 if password does not meet complexity requirements', async () => {
            User.findOne.mockResolvedValue(null);
            Otp.findOne.mockResolvedValue({ email: 'x@x.com', otp: 'hash', expiresAt: new Date(Date.now() + 60000) });
            const res = await request(app).post('/user/register').send({
                fullName: 'Test User', email: 'x@x.com', password: 'weak', role: 'student', otp: '123456'
            });
            expect(res.statusCode).toBe(400);
        });

        it('returns 400 for invalid OTP', async () => {
            const correctOtp = '123456';
            const otpHash = crypto.createHash('sha256').update(correctOtp).digest('hex');
            User.findOne.mockResolvedValue(null);
            Otp.findOne.mockResolvedValue({ email: 'a@b.com', otp: otpHash, expiresAt: new Date(Date.now() + 60000) });
            const res = await request(app).post('/user/register').send({
                fullName: 'Test User', email: 'a@b.com', password: VALID_PASS, role: 'student', otp: '999999'
            });
            expect(res.statusCode).toBe(400);
            expect(res.body.message).toMatch(/invalid/i);
        });

        it('returns 201 for valid registration with correct hashed OTP', async () => {
            const correctOtp = '654321';
            const otpHash = crypto.createHash('sha256').update(correctOtp).digest('hex');
            User.findOne
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce(null);
            Otp.findOne.mockResolvedValue({ email: 'ok@test.com', otp: otpHash, expiresAt: new Date(Date.now() + 60000) });
            Otp.deleteOne.mockResolvedValue({});
            User.create.mockResolvedValue({ _id: 'new1', fullName: 'Test User', email: 'ok@test.com', role: 'student' });

            const res = await request(app).post('/user/register').send({
                fullName: 'Test User', email: 'ok@test.com', password: VALID_PASS, role: 'student', otp: correctOtp
            });
            expect(res.statusCode).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.user.fullName).toBe('Test User');
            expect(res.body.user.password).toBeUndefined();
            expect(Otp.deleteOne).toHaveBeenCalled();
        });
    });

    // ── login ────────────────────────────────────────────────────────
    describe('POST /user/login', () => {
        it('returns 400 if email or password missing', async () => {
            const res = await request(app).post('/user/login').send({ email: 'x@x.com' });
            expect(res.statusCode).toBe(400);
        });

        it('returns 401 for non-existent email', async () => {
            User.findOne.mockResolvedValue(null);
            const res = await request(app).post('/user/login').send({ email: 'nope@test.com', password: 'pass' });
            expect(res.statusCode).toBe(401);
            expect(res.body.message).toMatch(/invalid/i);
        });

        it('returns 401 for wrong password', async () => {
            const bcrypt = await import('bcryptjs');
            const realHash = await bcrypt.default.hash('Correct@123', 10);
            User.findOne.mockResolvedValue({
                _id: 'u2', fullName: 'Jane', email: 'jane@test.com', role: 'student',
                password: realHash, isBanned: false
            });
            const res = await request(app).post('/user/login').send({ email: 'jane@test.com', password: 'Wrong@123' });
            expect(res.statusCode).toBe(401);
        });

        it('returns 200 and sets cookie for correct password', async () => {
            const bcrypt = await import('bcryptjs');
            const realHash = await bcrypt.default.hash('MyPass@123', 10);
            User.findOne.mockResolvedValue({
                _id: 'u3', fullName: 'Bob', email: 'bob@test.com', role: 'student',
                password: realHash, isBanned: false
            });
            const res = await request(app).post('/user/login').send({ email: 'bob@test.com', password: 'MyPass@123' });
            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.user.fullName).toBe('Bob');
            expect(res.body.user.password).toBeUndefined();
            const cookies = res.headers['set-cookie'];
            expect(cookies).toBeDefined();
            expect(cookies.some(c => c.startsWith('token='))).toBe(true);
        });

        it('does not expose password in response', async () => {
            const bcrypt = await import('bcryptjs');
            const realHash = await bcrypt.default.hash('Pass@1234', 10);
            User.findOne.mockResolvedValue({
                _id: 'u4', fullName: 'Secure', email: 's@test.com', role: 'student',
                password: realHash, isBanned: false
            });
            const res = await request(app).post('/user/login').send({ email: 's@test.com', password: 'Pass@1234' });
            expect(res.body.user.password).toBeUndefined();
        });
    });

    // ── getUser ──────────────────────────────────────────────────────
    describe('GET /user/getUser', () => {
        it('returns 401 without token', async () => {
            const res = await request(app).get('/user/getUser');
            expect(res.statusCode).toBe(401);
        });

        it('returns 200 with valid token', async () => {
            const token = makeToken({ _id: 'u5', email: 't@test.com', role: 'student' });
            User.findById.mockReturnValue(chainable({ _id: 'u5', fullName: 'TokenUser', email: 't@test.com', role: 'student' }));
            const res = await request(app).get('/user/getUser').set('Cookie', `token=${token}`);
            expect(res.statusCode).toBe(200);
            expect(res.body.user.fullName).toBe('TokenUser');
        });

        it('does not return password', async () => {
            const token = makeToken({ _id: 'u6', email: 'n@test.com', role: 'student' });
            User.findById.mockReturnValue(chainable({ _id: 'u6', fullName: 'NoPw', email: 'n@test.com', role: 'student', password: 'hidden' }));
            const res = await request(app).get('/user/getUser').set('Cookie', `token=${token}`);
            expect(res.body.user.password).toBeUndefined();
        });
    });

    // ── changePassword ───────────────────────────────────────────────
    describe('POST /user/change-password', () => {
        it('returns 401 without token', async () => {
            const res = await request(app).post('/user/change-password').send({});
            expect(res.statusCode).toBe(401);
        });

        it('returns 400 if fields are missing', async () => {
            const token = makeToken({ _id: 'u7', email: 'cp@test.com', role: 'student' });
            User.findById.mockReturnValue(chainable({ _id: 'u7', password: 'hashed' }));
            const res = await request(app).post('/user/change-password')
                .set('Cookie', `token=${token}`)
                .send({ currentPassword: 'old' });
            expect(res.statusCode).toBe(400);
        });
    });

    // ── forgot / reset password ──────────────────────────────────────
    describe('POST /user/forgot-password', () => {
        it('always returns 200 even if email does not exist (prevent enumeration)', async () => {
            User.findOne.mockResolvedValue(null);
            const res = await request(app).post('/user/forgot-password').send({ email: 'ghost@test.com' });
            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
        });

        it('generates a reset token and sends email for existing user', async () => {
            User.findOne.mockResolvedValue({ _id: 'u8', email: 'real@test.com', fullName: 'Real' });
            ResetToken.deleteMany.mockResolvedValue({});
            ResetToken.create.mockResolvedValue({});
            const res = await request(app).post('/user/forgot-password').send({ email: 'real@test.com' });
            expect(res.statusCode).toBe(200);
            expect(ResetToken.create).toHaveBeenCalled();
            expect(sendEmail).toHaveBeenCalled();
        });
    });

    describe('POST /user/reset-password', () => {
        it('returns 400 if token or newPassword missing', async () => {
            const res = await request(app).post('/user/reset-password').send({});
            expect(res.statusCode).toBe(400);
        });

        it('returns 400 for invalid/expired token', async () => {
            ResetToken.findOne.mockResolvedValue(null);
            const res = await request(app).post('/user/reset-password').send({ token: 'bad', newPassword: VALID_PASS });
            expect(res.statusCode).toBe(400);
        });
    });

    // ── logout ───────────────────────────────────────────────────────
    describe('POST /user/logout', () => {
        it('clears the cookie and returns 200', async () => {
            const res = await request(app).post('/user/logout');
            expect(res.statusCode).toBe(200);
            expect(res.body.success).toBe(true);
        });
    });

    // ── error handling ───────────────────────────────────────────────
    describe('Error handling', () => {
        it('handles malformed JSON body', async () => {
            const res = await request(app)
                .post('/user/login')
                .set('Content-Type', 'application/json')
                .send('{ broken json }');
            expect(res.statusCode).toBeGreaterThanOrEqual(400);
        });

        it('returns 404 for unknown route', async () => {
            const res = await request(app).get('/user/nonexistent');
            expect(res.statusCode).toBe(404);
        });
    });
});
