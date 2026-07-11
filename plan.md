# Production-Level Learning Management System (LMS) - System Blueprint & Plan

This document serves as the comprehensive system design, architecture blueprint, and execution roadmap for building a production-ready, scalable, and secure **Learning Management System (LMS)** using the **MERN Stack**.

---

## 1. System Architecture & Directory Structure

To support multi-portal capabilities (Student, Teacher, Admin), background video processing, secure streaming, AI-based grading, email verifications, and social logins, the project is structured as a monorepo.

### Directory Layout (Monorepo)

```
learning-management-system/
├── backend/
│   ├── config/             # Database connection, AWS S3/CloudFront, Stripe, Passport (OAuth), nodemailer
│   ├── controllers/        # Route controllers (Auth, Course, Progress, Quiz, AI, Payment, EmailVerify)
│   ├── middleware/         # Auth guards, role verification, rate limiting, error handler
│   ├── models/             # Mongoose schemas (User, Course, Progress, PracticeSet, Interaction)
│   ├── routes/             # RESTful API endpoints organized by domain
│   ├── services/           # External service wrappers (S3, CloudFront, OpenAI/Gemini, Stripe, EmailService)
│   ├── utils/              # Helper functions, logger, certificate generator, otpGenerator
│   ├── package.json
│   └── server.js           # Server entry point
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/         # Global styles, static graphics
│   │   ├── components/     # Reusable UI components (Video Player, Sidebar Chatbot, Quiz Interface)
│   │   ├── context/        # Auth and theme context
│   │   ├── features/       # Redux Toolkit slices (authSlice, courseSlice, progressSlice)
│   │   ├── hooks/          # Custom hooks (useAuth, useLocalStorage, useActiveTimer)
│   │   ├── pages/          # Student, Teacher, Admin portals, AuthPortal, ProfilePage, LandingPage
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── README.md
└── plan.md                 # This planning document
```

---

## 2. Updated Database Schemas (MongoDB + Mongoose)

To accommodate advanced security features—including email OTP verification, forgot password flows, purchase receipts, social OAuth logins, alongside our practice sets, video milestones, and doubt resolution boards—here are the updated collections.

### A. Users Collection (`models/User.js`)
```javascript
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String }, // Optional for social login only accounts
  role: { type: String, enum: ['student', 'teacher', 'admin'], default: 'student' },
  avatarUrl: { type: String, default: '' },
  
  // Email verification status
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String },
  emailVerificationExpires: { type: Date },

  // Forgot password verification status
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },

  // Social OAuth credentials
  socialProviders: {
    googleId: { type: String, sparse: true, index: true },
    facebookId: { type: String, sparse: true, index: true },
    linkedinId: { type: String, sparse: true, index: true }
  },

  purchasedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  isBanned: { type: Boolean, default: false },
  payoutDetails: {
    stripeAccountId: { type: String },
    bankDetails: { type: Object }
  }
}, { timestamps: true });
```

### B. Courses Collection (`models/Course.js`)
```javascript
const VideoSchema = new mongoose.Schema({
  title: { type: String, required: true },
  videoUrl: { type: String, required: true }, // CloudFront Signed URL target
  duration: { type: Number, required: true },  // in seconds
  resources: [{ type: String }],              // S3 links to PDF / source code
  milestones: [{
    timestamp: { type: Number, required: true }, // in seconds
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctAnswer: { type: String, required: true }
  }]
});

const ModuleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  videos: [VideoSchema]
});

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  thumbnailUrl: { type: String, required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  modules: [ModuleSchema],
  isApproved: { type: Boolean, default: false, index: true },
  category: { type: String, required: true },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' }
}, { timestamps: true });
```

### C. Enrollments & Progress Collection (`models/Progress.js`)
```javascript
const ProgressSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  completedVideos: [{ type: mongoose.Schema.Types.ObjectId }], // IDs of completed VideoSchema elements
  playbackTimestamps: {
    type: Map,
    of: Number // Key: VideoID (string), Value: last watched timestamp in seconds
  },
  overallProgressPercentage: { type: Number, default: 0, min: 0, max: 100 },
  certificateIssued: { type: Boolean, default: false },
  certificateUrl: { type: String }
}, { timestamps: true });
```

### D. Practice Sets Collection (`models/PracticeSet.js`)
```javascript
const PracticeSetSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  type: { type: String, enum: ['MCQ', 'Theory', 'Coding'], required: true },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
  questions: [{
    questionText: { type: String, required: true },
    options: [{ type: String }], // Optional (populated if MCQ)
    correctOptionIndex: { type: Number }, // Optional (populated if MCQ)
    idealKeywords: [{ type: String }], // Optional (populated if Theory)
    studentResponse: { type: String }, // User input
    aiGrade: { type: Number }, // Conceptual score 0-100 (if Theory)
    aiFeedback: { type: String }, // Feedback generated by LLM
    isCorrect: { type: Boolean } // For MCQ / Coding evaluation
  }],
  isCompleted: { type: Boolean, default: false },
  overallScore: { type: Number }
}, { timestamps: true });
```

### E. Timestamp-Based Video Interaction Q&A (`models/Interaction.js`)
```javascript
const ReplySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true }
}, { timestamps: true });

const InteractionSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  videoId: { type: mongoose.Schema.Types.ObjectId, required: true },
  timestamp: { type: Number, required: true }, // position in video in seconds
  question: { type: String, required: true },
  replies: [ReplySchema],
  isResolved: { type: Boolean, default: false }
}, { timestamps: true });
```

---

## 3. High-Fidelity Architecture Solutions

### A. Video Optimization (HLS & DRM Security)
1. **Adaptive Bitrate Transcoding:** Use AWS Elemental MediaConvert to transcode raw uploads into HLS. A Lambda trigger on S3 bucket uploads handles this transition automatically.
2. **Access Control (CloudFront Signed Cookies/URLs):** Direct client requests to the CDN are signed on the backend using private keys. Signed URLs have a short TTL of 30 minutes to prevent unauthorized URL sharing.
3. **Playback Token Verification:** A middleware checks if the requesting user has an active enrollment in the course before issuing CloudFront Signed URLs/Cookies.

### B. Context-Aware RAG (Retrieval-Augmented Generation) Chatbot
1. **Transcripts & Materials Processing:** Course modules and video transcripts are chunked and embedded via Gemini/OpenAI Embedding APIs.
2. **Vector DB Storage (Pinecone):** Chunk vectors are stored in Pinecone with metadata mapping (`courseId`, `videoId`, `timestampRange`).
3. **Real-time Querying:** When a student queries the chatbot at timestamp `X`, the backend retrieves relevant context from Pinecone filtered by `courseId`, feeds the context + user query into Gemini/OpenAI, and stream-returns the explanation to the React sidebar.

### C. Advanced Auth Operations (Mailing Verification & OAuth Sign Ins)
1. **Email OTP Verification Flow:**
   - **Registration:** Upon register post, backend generates a 6-digit OTP, stores it hashed in DB, and dispatches an HTML email via `nodemailer` (transmitting via SMTP like SendGrid/Amazon SES). User account is locked until verified.
   - **Forgot Password:** A request to `/api/auth/forgot` issues a secure signed token link containing a 10-minute expiration. Checking the email link prompts password updates.
   - **Purchase Verification:** Successful checkouts trigger automated emails summarizing course billing invoices, QR code licenses, and receipt credentials.
2. **Social Logins integration:**
   - **OAuth Strategy:** Backend implements `passport-google-oauth20`, `passport-facebook`, and `passport-linkedin-oauth2` callback triggers.
   - **Frontend Clicks:** Displays Google, Facebook, and LinkedIn buttons. Selecting an option redirects the browser to social OAuth pages, which authenticate user details, redirect them back to backend routers, generate JWT tokens, and store session contexts.

---

## 4. Complete Execution Roadmap

```mermaid
gantt
    title LMS Phase-Wise Development Timeline
    dateFormat  YYYY-MM-DD
    section Phase 1: Core Foundations
    Repo & Environment Setup             :active, p1_1, 2026-07-11, 2d
    Social Login & OTP Email Verification:p1_2, after p1_1, 3d
    S3 Course Upload Studio              :p1_3, after p1_2, 4d
    Payment & Email Invoice Receipts     :p1_4, after p1_3, 3d
    section Phase 2: Testing Engine
    Custom Practice Set Builder          :p2_1, after p1_4, 4d
    Auto-grading & Interactive Quizzes   :p2_2, after p2_1, 3d
    section Phase 3: AI & Advanced features
    RAG Sidebar Chatbot (Gemini/Pinecone):p3_1, after p2_2, 5d
    AI Quiz & Theory Grading Engine      :p3_2, after p3_1, 4d
    CloudFront Signed Playback & PWA     :p3_3, after p3_2, 4d
    Automated QR Code Certificates       :p3_4, after p3_3, 2d
```

### Phase 1: Core Foundations (Current Status)
* **Frontend Prototype:** Complete. Single Page Application (React, local context state storage database, unified styling theme for Light/Dark mode, profile billing, student analytics bars) is constructed and running on port 3000/3001.
* **Authentication Security:** Implementing access tokens inside `httpOnly` secure cookies. Role-based routes (`requireRole(['teacher', 'admin'])`). Implementing Passport OAuth logins (Google, FB, LinkedIn) and Nodemailer SMTP OTP dispatchers.
* **Content Upload:** Integrate S3 presigned URLs for video assets.
* **Storefront:** Browse courses, view details, checkout with Stripe checkout sessions.

### Phase 2: Testing Engine
* **Practice Sets:** Allow students to choose settings (Difficulty, Type, Focus area) and query MongoDB to construct practice quizzes.
* **Dashboard:** Visual charts displaying quiz performance history and areas needing spaced repetition.

### Phase 3: AI & Advanced features
* **RAG Integration:** Ingest transcript vector embeddings into Pinecone or MongoDB Vector Search index.
* **AI Quiz Gen:** Automatically parse a video's transcript/text resources using Gemini API to create a 10-question MCQ set.
* **Video Milestones:** Custom React video player on top of Video.js that triggers modals at defined timestamps.
* **Certificates:** Generate verified PDFs using `pdfkit` and attach dynamic QR codes for third-party verification.
