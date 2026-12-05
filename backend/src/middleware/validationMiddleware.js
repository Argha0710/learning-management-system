import { body, validationResult } from 'express-validator';

// Helper to handle validation errors
export const validateRequest = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const mapped = errors.array().map(err => ({ field: err.path, message: err.msg }));
        return res.status(400).json({
            success: false,
            message: mapped[0]?.message || 'Validation failed',
            errors: mapped
        });
    }
    next();
};

export const registerValidationRules = [
    body('fullName')
        .trim()
        .notEmpty().withMessage('Full name is required')
        .isLength({ min: 2, max: 50 }).withMessage('Full name must be between 2 and 50 characters')
        .matches(/^[a-zA-Z\s.-]+$/).withMessage('Full name can only contain letters, spaces, periods, and hyphens'),
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email address')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
        .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    body('role')
        .optional()
        .isIn(['student', 'teacher', 'instructor']).withMessage('Invalid role specified'),
    body('otp')
        .trim()
        .notEmpty().withMessage('Verification code is required')
        .isLength({ min: 6, max: 6 }).withMessage('Verification code must be exactly 6 digits')
        .isNumeric().withMessage('Verification code must be numeric')
];

export const sendOtpValidationRules = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email address')
        .normalizeEmail()
];

export const loginValidationRules = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email address')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
];

export const updateProfileValidationRules = [
    body('fullName')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 }).withMessage('Full name must be between 2 and 50 characters')
        .matches(/^[a-zA-Z\s.-]+$/).withMessage('Full name can only contain letters, spaces, periods, and hyphens'),
    body('email')
        .optional()
        .trim()
        .isEmail().withMessage('Please provide a valid email address')
        .normalizeEmail()
];

export const courseValidationRules = [
    body('title')
        .trim()
        .notEmpty().withMessage('Course title is required')
        .isLength({ min: 3, max: 100 }).withMessage('Course title must be between 3 and 100 characters'),
    body('description')
        .trim()
        .notEmpty().withMessage('Course description is required')
        .isLength({ min: 10, max: 2000 }).withMessage('Course description must be between 10 and 2000 characters'),
    body('amount')
        .notEmpty().withMessage('Course price (amount) is required')
        .isFloat({ min: 0 }).withMessage('Course price must be a non-negative number')
];

export const moduleValidationRules = [
    body('title')
        .trim()
        .notEmpty().withMessage('Module title is required')
        .isLength({ min: 3, max: 100 }).withMessage('Module title must be between 3 and 100 characters')
];

export const lessonValidationRules = [
    body('title')
        .trim()
        .notEmpty().withMessage('Lesson title is required')
        .isLength({ min: 3, max: 100 }).withMessage('Lesson title must be between 3 and 100 characters'),
    body('type')
        .trim()
        .notEmpty().withMessage('Lesson type is required')
        .isIn(['video', 'pdf']).withMessage('Lesson type must be video or pdf')
];
