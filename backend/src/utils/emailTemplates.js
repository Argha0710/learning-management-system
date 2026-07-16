// AetherLMS HTML Email Templates Design System (Dark/Neon aesthetic)

const baseTemplate = (content) => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AetherLMS</title>
    <style>
        body {
            background-color: #090d16;
            color: #f3f4f6;
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
        }
        .container {
            max-width: 600px;
            margin: 40px auto;
            background: rgba(17, 24, 39, 0.95);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
        }
        .header {
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            color: #ffffff;
            font-size: 24px;
            margin: 0;
            font-weight: 800;
            letter-spacing: -0.02em;
        }
        .content {
            padding: 40px;
            line-height: 1.6;
        }
        .content p {
            color: #9ca3af;
            font-size: 16px;
            margin: 0 0 20px 0;
        }
        .content h2 {
            color: #ffffff;
            font-size: 20px;
            font-weight: 700;
            margin: 0 0 20px 0;
            letter-spacing: -0.01em;
        }
        .btn {
            display: inline-block;
            background: linear-gradient(135deg, #6366f1, #4f46e5);
            color: #ffffff !important;
            text-decoration: none;
            padding: 14px 28px;
            font-size: 15px;
            font-weight: 600;
            border-radius: 8px;
            text-align: center;
            margin: 20px 0;
            box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
        }
        .otp-box {
            background: rgba(99, 102, 241, 0.1);
            border: 1px dashed #6366f1;
            padding: 20px;
            border-radius: 10px;
            font-size: 32px;
            font-weight: 800;
            letter-spacing: 6px;
            text-align: center;
            color: #818cf8;
            margin: 30px 0;
        }
        .footer {
            padding: 30px 40px;
            background: #0d1222;
            border-top: 1px solid rgba(255, 255, 255, 0.05);
            text-align: center;
            font-size: 12px;
            color: #64748b;
        }
        .footer a {
            color: #818cf8;
            text-decoration: none;
        }
        .receipt-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        .receipt-table th {
            text-align: left;
            padding: 10px;
            color: #ffffff;
            font-size: 14px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .receipt-table td {
            padding: 12px 10px;
            color: #9ca3af;
            font-size: 14px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>AetherLMS</h1>
        </div>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p>This email was automatically sent by AetherLMS. Please do not reply directly to this email.</p>
            <p>&copy; ${new Date().getFullYear()} AetherLMS. All rights reserved. <br/> <a href="#">Unsubscribe</a></p>
        </div>
    </div>
</body>
</html>
`;

export const otpEmailTemplate = (otpCode, expiryMinutes = 10) => baseTemplate(`
    <h2>Verify Your Email</h2>
    <p>Thank you for registering on AetherLMS. Please use the following 6-digit One-Time Password (OTP) to complete your account verification. This code is confidential and will expire in ${expiryMinutes} minutes.</p>
    <div class="otp-box">${otpCode}</div>
    <p>If you did not request this code, please ignore this email or secure your account.</p>
`);

export const welcomeEmailTemplate = (name) => baseTemplate(`
    <h2>Welcome to AetherLMS, ${name}! 🎉</h2>
    <p>Your account has been verified successfully. We are excited to have you join our gamified learning community.</p>
    <p>Here are some quick things you can do to get started right away:</p>
    <ul>
        <li>Browse our catalog of production-grade courses</li>
        <li>Complete daily practice challenges to build your streak</li>
        <li>Earn XP points and master achievements</li>
    </ul>
    <div style="text-align: center;">
        <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}" class="btn">Explore Courses</a>
    </div>
`);

export const purchaseConfirmationTemplate = (name, orderDetails) => baseTemplate(`
    <h2>Payment Confirmed ✅</h2>
    <p>Thank you for your purchase, ${name}! Your transaction was completed successfully and your course is now unlocked.</p>
    
    <h3>Order Summary</h3>
    <table class="receipt-table">
        <thead>
            <tr>
                <th>Course</th>
                <th>Price</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>${orderDetails.courseTitle}</td>
                <td>$${orderDetails.amount}</td>
            </tr>
            <tr style="font-weight: bold;">
                <td style="color: #ffffff;">Total Paid</td>
                <td style="color: #818cf8;">$${orderDetails.amount}</td>
            </tr>
        </tbody>
    </table>
    
    <p>Stripe Transaction ID: <code style="color:#ffffff;">${orderDetails.transactionId}</code></p>
    
    <div style="text-align: center;">
        <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard" class="btn">Start Learning Now</a>
    </div>
`);

export const enrollmentConfirmationTemplate = (name, courseTitle) => baseTemplate(`
    <h2>Enrolled Successfully! 🎓</h2>
    <p>Hi ${name}, you have been enrolled in the course: <strong>${courseTitle}</strong>.</p>
    <p>You can access all modules, lessons, quizzes, and Q&A boards immediately.</p>
    <div style="text-align: center;">
        <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard" class="btn">Go to Course</a>
    </div>
`);

export const passwordResetTemplate = (name, resetUrl, expiryMinutes = 60) => baseTemplate(`
    <h2>Password Reset Request</h2>
    <p>Hi ${name}, we received a request to reset the password associated with this email address. Click the button below to set a new password. This reset link is valid for ${expiryMinutes} minutes.</p>
    <div style="text-align: center;">
        <a href="${resetUrl}" class="btn">Reset Password</a>
    </div>
    <p>If you did not request a password reset, please ignore this email. Your password will remain unchanged.</p>
`);

export const passwordChangedTemplate = () => baseTemplate(`
    <h2>Password Changed Successfully</h2>
    <p>Your account password was updated successfully. If you performed this action, no further steps are needed.</p>
    <p><strong>If you did not change your password</strong>, please reset it immediately or contact our support team to secure your account.</p>
`);

export const instructorEnrollmentTemplate = (instructorName, courseTitle, studentName, payoutAmount) => baseTemplate(`
    <h2>🎉 New Student Enrolled!</h2>
    <p>Congratulations ${instructorName}, a student has purchased your course!</p>
    <ul>
        <li><strong>Course:</strong> ${courseTitle}</li>
        <li><strong>Student:</strong> ${studentName}</li>
        <li><strong>Your Share (70% split):</strong> $${payoutAmount}</li>
    </ul>
    <div style="text-align: center;">
        <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/instructor/dashboard" class="btn">Go to Dashboard</a>
    </div>
`);

export const courseCompletionTemplate = (name, courseTitle, certificateUrl) => baseTemplate(`
    <h2>🎓 Course Completed!</h2>
    <p>Amazing job, ${name}! You have completed all lessons in <strong>${courseTitle}</strong> and scored 100% progress.</p>
    <p>Your official completion certificate has been generated and is ready to download.</p>
    <div style="text-align: center;">
        <a href="${certificateUrl}" class="btn">Download Certificate</a>
    </div>
`);

export const courseModerationTemplate = (courseTitle, status, reason = "") => {
    const isApproved = status === 'approved';
    const heading = isApproved ? 'Course Approved! ✅' : 'Course Needs Changes ❌';
    const bodyText = isApproved
        ? `We are pleased to inform you that your course <strong>${courseTitle}</strong> has been approved by our moderation team and is now live in the catalog.`
        : `Our moderation team reviewed your course <strong>${courseTitle}</strong> and found some areas that need changes before it can be published.<br/><br/><strong>Feedback:</strong> ${reason}`;
    
    return baseTemplate(`
        <h2>${heading}</h2>
        <p>${bodyText}</p>
        <div style="text-align: center;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/instructor/my-courses" class="btn">Manage Course</a>
        </div>
    `);
};

export const doubtReplyTemplate = (studentName, courseTitle, replyText) => baseTemplate(`
    <h2>New Reply to Your Doubt</h2>
    <p>Hi ${studentName}, the instructor has replied to your question in the course: <strong>${courseTitle}</strong>.</p>
    <blockquote style="background: rgba(255,255,255,0.03); border-left: 4px solid #6366f1; padding: 15px; margin: 20px 0; color: #e5e7eb;">
        "${replyText}"
    </blockquote>
    <div style="text-align: center;">
        <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard" class="btn">View Discussion</a>
    </div>
`);
