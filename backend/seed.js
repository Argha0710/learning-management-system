import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./src/models/userModel.js";
import Course from "./src/models/courseModel.js";
import Module from "./src/models/moduleModel.js";
import Lesson from "./src/models/lessonModel.js";
import Enrollment from "./src/models/enrollmentModel.js";
import Doubt from "./src/models/doubtModel.js";
import Article from "./src/models/articleModel.js";
import PracticeSet from "./src/models/practiceSetModel.js";
import main from "./src/config/database.js";
import "dotenv/config";

const PLACEHOLDER_THUMB = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80";
const PLACEHOLDER_VIDEO = "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const PLACEHOLDER_DOC = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

function slugify(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

const seedDatabase = async () => {
    try {
        const dbUri = process.env.DB_CONNECT_STRING;
        if (!dbUri) {
            console.error("Error: DB_CONNECT_STRING is not defined in backend/.env");
            process.exit(1);
        }

        console.log("Connecting to MongoDB...");
        await main();
        console.log("Connected to MongoDB.");

        console.log("Clearing all collections...");
        await Promise.all([
            User.deleteMany({}),
            Course.deleteMany({}),
            Module.deleteMany({}),
            Lesson.deleteMany({}),
            Enrollment.deleteMany({}),
            Doubt.deleteMany({}),
            Article.deleteMany({}),
            PracticeSet.deleteMany({})
        ]);
        console.log("Collections cleared.");

        const hashedPassword = await bcrypt.hash("password123", 10);

        // ─── USERS ─────────────────────────────────────────────────────
        console.log("Seeding users...");
        const users = await User.create([
            { fullName: "Admin Root", email: "admin@lms.com", password: hashedPassword, role: "admin" },
            { fullName: "Sarah Jenkins", email: "teacher@lms.com", password: hashedPassword, role: "instructor" },
            { fullName: "Marcus Chen", email: "marcus@lms.com", password: hashedPassword, role: "instructor" },
            { fullName: "Priya Sharma", email: "priya@lms.com", password: hashedPassword, role: "instructor" },
            { fullName: "Alex Johnson", email: "student@lms.com", password: hashedPassword, role: "student" },
            { fullName: "Emily Davis", email: "emily@lms.com", password: hashedPassword, role: "student" },
            { fullName: "James Wilson", email: "james@lms.com", password: hashedPassword, role: "student" },
            { fullName: "Olivia Brown", email: "olivia@lms.com", password: hashedPassword, role: "student" },
            { fullName: "Ethan Taylor", email: "ethan@lms.com", password: hashedPassword, role: "student" },
            { fullName: "Sophia Anderson", email: "sophia@lms.com", password: hashedPassword, role: "student" },
        ]);

        const admin = users[0];
        const [sarah, marcus, priya] = [users[1], users[2], users[3]];
        const students = users.slice(4);

        // ─── COURSES ───────────────────────────────────────────────────
        console.log("Seeding courses...");
        const courseData = [
            {
                title: "Full-Stack Web Development with MERN",
                description: "Master MongoDB, Express, React, and Node.js. Build production-ready applications from scratch with authentication, payments, and deployment.",
                amount: 49.99,
                instructor: sarah._id,
                category: "Development",
                difficulty: "intermediate",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80", publicId: "seed/mern-course" }
            },
            {
                title: "Python for Data Science and Machine Learning",
                description: "From Python basics to advanced ML algorithms. Learn NumPy, Pandas, Scikit-learn, and TensorFlow with hands-on projects.",
                amount: 59.99,
                instructor: marcus._id,
                category: "AI/ML",
                difficulty: "intermediate",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80", publicId: "seed/python-ml" }
            },
            {
                title: "AWS Cloud Architecture Fundamentals",
                description: "Design scalable, resilient cloud architectures on AWS. Covers EC2, S3, Lambda, RDS, and Infrastructure as Code with Terraform.",
                amount: 69.99,
                instructor: sarah._id,
                category: "DevOps",
                difficulty: "advanced",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80", publicId: "seed/aws-cloud" }
            },
            {
                title: "Cybersecurity Essentials: Ethical Hacking",
                description: "Learn penetration testing, network security, and vulnerability assessment. Prepare for CompTIA Security+ certification.",
                amount: 79.99,
                instructor: priya._id,
                category: "Security",
                difficulty: "advanced",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80", publicId: "seed/cyber-sec" }
            },
            {
                title: "React Native: Build Mobile Apps",
                description: "Create cross-platform mobile applications with React Native. Ship to both iOS and Android from a single codebase.",
                amount: 0,
                instructor: marcus._id,
                category: "Development",
                difficulty: "beginner",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80", publicId: "seed/react-native" }
            },
            {
                title: "Docker & Kubernetes Masterclass",
                description: "Containerize applications and orchestrate deployments at scale. Docker Compose, Kubernetes clusters, Helm charts, and CI/CD pipelines.",
                amount: 44.99,
                instructor: sarah._id,
                category: "DevOps",
                difficulty: "intermediate",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1605745341112-85968b19335b?auto=format&fit=crop&w=800&q=80", publicId: "seed/docker-k8s" }
            },
            {
                title: "Introduction to Database Design",
                description: "Learn relational database fundamentals, SQL, normalization, and basic NoSQL concepts. Build your first database-driven application.",
                amount: 0,
                instructor: priya._id,
                category: "Database",
                difficulty: "beginner",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=800&q=80", publicId: "seed/db-design" }
            },
            {
                title: "System Design Interview Preparation",
                description: "Ace your system design interviews. Cover load balancers, caching, message queues, database sharding, and microservices architecture.",
                amount: 39.99,
                instructor: marcus._id,
                category: "Architecture",
                difficulty: "advanced",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80", publicId: "seed/sys-design" }
            },
            {
                title: "HTML & CSS for Complete Beginners",
                description: "Start your web development journey. Learn semantic HTML, modern CSS layouts with Flexbox and Grid, and responsive design principles.",
                amount: 0,
                instructor: priya._id,
                category: "Frontend",
                difficulty: "beginner",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?auto=format&fit=crop&w=800&q=80", publicId: "seed/html-css" }
            },
            {
                title: "Node.js Backend Engineering",
                description: "Build scalable backend services with Node.js and Express. REST APIs, GraphQL, WebSockets, job queues, and real-time applications.",
                amount: 54.99,
                instructor: sarah._id,
                category: "Backend",
                difficulty: "intermediate",
                isPublished: true,
                thumbnail: { url: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?auto=format&fit=crop&w=800&q=80", publicId: "seed/nodejs-backend" }
            },
        ];

        const courses = await Course.create(courseData);

        // ─── MODULES & LESSONS ─────────────────────────────────────────
        console.log("Seeding modules and lessons...");

        const moduleDefinitions = [
            // Course 0: MERN
            { title: "Node.js Foundations", order: 1, courseIdx: 0, lessons: ["Installing Node.js and npm", "Your First Node Script", "Modules and Imports", "HTTP Server from Scratch"] },
            { title: "Express Framework", order: 2, courseIdx: 0, lessons: ["Routing and Middleware", "Building REST APIs", "Error Handling Patterns"] },
            { title: "React Essentials", order: 3, courseIdx: 0, lessons: ["JSX and Components", "State and Props", "Hooks Deep Dive", "Forms and Validation"] },
            { title: "MongoDB & Mongoose", order: 4, courseIdx: 0, lessons: ["Document Databases Explained", "CRUD with Mongoose", "Relationships and Population"] },
            // Course 1: Python ML
            { title: "Python Basics", order: 1, courseIdx: 1, lessons: ["Python Setup and Syntax", "Data Types and Structures", "Control Flow and Functions"] },
            { title: "NumPy & Pandas", order: 2, courseIdx: 1, lessons: ["NumPy Arrays and Operations", "Pandas DataFrames", "Data Cleaning Techniques"] },
            { title: "Machine Learning", order: 3, courseIdx: 1, lessons: ["Supervised Learning", "Unsupervised Learning", "Model Evaluation Metrics"] },
            // Course 2: AWS
            { title: "Cloud Fundamentals", order: 1, courseIdx: 2, lessons: ["AWS Account Setup", "IAM and Security Basics"] },
            { title: "Compute Services", order: 2, courseIdx: 2, lessons: ["EC2 Instances Deep Dive", "Lambda Functions", "Auto Scaling Groups"] },
            // Course 3: Cybersecurity
            { title: "Security Foundations", order: 1, courseIdx: 3, lessons: ["CIA Triad and Threat Landscape", "Network Security Fundamentals"] },
            { title: "Penetration Testing", order: 2, courseIdx: 3, lessons: ["Reconnaissance Techniques", "Vulnerability Scanning"] },
            // Course 4: React Native (free)
            { title: "Getting Started", order: 1, courseIdx: 4, lessons: ["React Native Setup", "Your First Mobile App", "Navigation and Routing"] },
            // Course 5: Docker/K8s
            { title: "Docker Essentials", order: 1, courseIdx: 5, lessons: ["Containers vs Virtual Machines", "Dockerfile and Images", "Docker Compose"] },
            { title: "Kubernetes", order: 2, courseIdx: 5, lessons: ["K8s Architecture", "Deployments and Services"] },
            // Course 6: DB Design (free)
            { title: "Relational Databases", order: 1, courseIdx: 6, lessons: ["Tables and Relationships", "SQL Fundamentals"] },
            // Course 7: System Design
            { title: "Distributed Systems", order: 1, courseIdx: 7, lessons: ["CAP Theorem", "Load Balancing Strategies"] },
            { title: "Database Internals", order: 2, courseIdx: 7, lessons: ["Sharding and Replication", "Caching Strategies"] },
            // Course 8: HTML/CSS (free)
            { title: "HTML Foundations", order: 1, courseIdx: 8, lessons: ["Semantic HTML Elements", "Forms and Accessibility"] },
            { title: "Modern CSS", order: 2, courseIdx: 8, lessons: ["Flexbox Layout", "CSS Grid System"] },
            // Course 9: Node.js Backend
            { title: "Advanced Express", order: 1, courseIdx: 9, lessons: ["Middleware Chains", "Authentication Patterns"] },
            { title: "Production Patterns", order: 2, courseIdx: 9, lessons: ["Rate Limiting and Security", "Logging and Monitoring"] },
        ];

        const allModules = [];
        const allLessons = [];

        for (const modDef of moduleDefinitions) {
            // Create module first (without lessons — Lesson requires module ref)
            const mod = await Module.create({
                title: modDef.title,
                order: modDef.order,
                courseId: courses[modDef.courseIdx]._id,
                lessons: [],
                comments: []
            });

            // Create lessons with module reference
            const lessonIds = [];
            for (let i = 0; i < modDef.lessons.length; i++) {
                const isEven = i % 2 === 0;
                const lesson = await Lesson.create({
                    title: modDef.lessons[i],
                    type: isEven ? "video" : "pdf",
                    order: i + 1,
                    module: mod._id,
                    content: {
                        url: isEven ? PLACEHOLDER_VIDEO : PLACEHOLDER_DOC,
                        publicId: `seed/lesson-${slugify(modDef.lessons[i])}`
                    },
                    comments: []
                });
                lessonIds.push(lesson._id);
                allLessons.push(lesson);
            }

            // Update module with lesson IDs
            mod.lessons = lessonIds;
            await mod.save();

            allModules.push(mod);
            await Course.findByIdAndUpdate(courses[modDef.courseIdx]._id, { $push: { modules: mod._id } });
        }

        // ─── ENROLLMENTS ───────────────────────────────────────────────
        console.log("Seeding enrollments...");
        const enrollmentData = [];
        for (const student of students) {
            const enrolledCourseCount = 2 + Math.floor(Math.random() * 3);
            const shuffledCourses = [...courses].sort(() => 0.5 - Math.random());
            for (let i = 0; i < Math.min(enrolledCourseCount, shuffledCourses.length); i++) {
                const course = shuffledCourses[i];
                const progressPercent = Math.floor(Math.random() * 80);
                enrollmentData.push({
                    student: student._id,
                    course: course._id,
                    paymentStatus: course.amount > 0 ? "paid" : "free",
                    amountPaid: course.amount > 0 ? course.amount : 0,
                    progress: progressPercent,
                    enrolledAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000)
                });
            }
        }
        await Enrollment.create(enrollmentData);

        // ─── ARTICLES ──────────────────────────────────────────────────
        console.log("Seeding articles...");
        const articleData = [
            {
                title: "Understanding the Event Loop in Node.js",
                slug: "understanding-event-loop-nodejs",
                content: "The event loop is the heart of Node.js concurrency model. Unlike traditional multi-threaded servers, Node.js uses a single-threaded event loop to handle thousands of concurrent connections efficiently.\n\nWhen you call `setTimeout`, `fs.readFile`, or make an HTTP request, Node.js doesn't block the main thread. Instead, it delegates these operations to the system kernel or libuv thread pool and registers callbacks.\n\nThe event loop phases are: timers, pending callbacks, idle/prepare, poll, check, and close callbacks. Each phase has its own queue of callbacks. The loop processes all callbacks in a phase before moving to the next.\n\nKey takeaway: Long-running synchronous operations will block the event loop. Always use asynchronous APIs or worker threads for CPU-intensive tasks.",
                excerpt: "A deep dive into how Node.js handles asynchronous operations under the hood, and why it matters for your applications.",
                author: sarah._id,
                category: "Backend",
                tags: ["nodejs", "async", "performance"],
                coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
                readTime: 8,
                views: 342
            },
            {
                title: "MongoDB Aggregation Pipeline: A Practical Guide",
                slug: "mongodb-aggregation-pipeline-guide",
                content: "The aggregation pipeline is MongoDB's framework for data transformation and analysis. Think of it as SQL's GROUP BY, JOIN, and ORDER BY combined into a powerful pipeline.\n\nA pipeline consists of stages. Each stage transforms the documents as they pass through. Common stages include:\n\n$match - filters documents (like WHERE)\n$group - groups by a key (like GROUP BY)\n$project - reshapes documents (like SELECT)\n$sort - orders results (like ORDER BY)\n$lookup - joins collections (like JOIN)\n\nExample: Find the top 5 courses by enrollment count.\n```javascript\nCourse.aggregate([\n  { $lookup: { from: 'enrollments', localField: '_id', foreignField: 'course', as: 'enrollments' } },\n  { $project: { title: 1, enrollmentCount: { $size: '$enrollments' } } },\n  { $sort: { enrollmentCount: -1 } },\n  { $limit: 5 }\n])\n```\n\nPerformance tip: Always start with $match to reduce the number of documents flowing through subsequent stages.",
                excerpt: "Master MongoDB's most powerful data analysis tool with practical examples and performance tips.",
                author: marcus._id,
                category: "Database",
                tags: ["mongodb", "aggregation", "database"],
                coverImage: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=800&q=80",
                readTime: 10,
                views: 521
            },
            {
                title: "React Performance Optimization Checklist",
                slug: "react-performance-optimization",
                content: "React applications can become sluggish without proper optimization. Here is a comprehensive checklist to keep your React apps fast:\n\n1. Use React.memo() for components that render the same output given the same props\n2. useMemo() for expensive calculations that don't need to re-run every render\n3. useCallback() for event handlers passed to memoized children\n4. Avoid inline object/function definitions in JSX props\n5. Code-split with React.lazy() and Suspense\n6. Virtualize long lists with react-window\n7. Avoid unnecessary re-renders with state colocation\n8. Use production builds for deployment\n9. Profile with React DevTools Profiler\n10. Consider server-side rendering for initial load performance",
                excerpt: "Ten essential techniques to make your React application blazing fast, from memoization to code splitting.",
                author: sarah._id,
                category: "Frontend",
                tags: ["react", "performance", "optimization"],
                coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80",
                readTime: 7,
                views: 893
            },
            {
                title: "Designing Secure REST APIs: Best Practices",
                slug: "secure-rest-api-design",
                content: "Security should be baked into your API design from day one. Here are the essential practices:\n\nAuthentication: Use JWT tokens with short expiry and refresh tokens. Never store sensitive data in JWTs.\n\nAuthorization: Implement role-based access control (RBAC). Always check permissions on the server side.\n\nInput Validation: Validate and sanitize all user inputs. Use libraries like express-validator or Joi.\n\nRate Limiting: Protect against brute-force attacks with rate limiting. Use express-rate-limit.\n\nHTTPS: Always enforce HTTPS in production. Use HSTS headers.\n\nCORS: Whitelist specific origins. Never use `origin: '*'` with credentials.\n\nHeaders: Use helmet.js to set secure HTTP headers automatically.\n\nLogging: Log authentication events and suspicious activities for auditing.",
                excerpt: "Essential security patterns every backend developer should implement in their REST APIs.",
                author: priya._id,
                category: "Security",
                tags: ["security", "api", "authentication"],
                coverImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80",
                readTime: 6,
                views: 467
            },
            {
                title: "Docker Containers for Development: A Beginner's Guide",
                slug: "docker-containers-beginners-guide",
                content: "Docker eliminates the 'it works on my machine' problem by packaging your application with all its dependencies into a container.\n\nKey concepts:\n- Image: A read-only template with instructions for creating a container\n- Container: A runnable instance of an image\n- Dockerfile: A script with instructions to build an image\n- Volume: Persistent data storage outside the container lifecycle\n\nA basic Node.js Dockerfile:\n```dockerfile\nFROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --only=production\nCOPY . .\nEXPOSE 3000\nCMD [\"node\", \"src/index.js\"]\n```\n\nBenefits for development:\n1. Consistent environments across team members\n2. Easy onboarding - just run docker-compose up\n3. Isolated dependencies per project\n4. Quick teardown and rebuild\n5. Matches production environment",
                excerpt: "Stop fighting environment issues. Learn how Docker containers streamline development and deployment.",
                author: sarah._id,
                category: "DevOps",
                tags: ["docker", "containers", "devops"],
                coverImage: "https://images.unsplash.com/photo-1605745341112-85968b19335b?auto=format&fit=crop&w=800&q=80",
                readTime: 9,
                views: 612
            },
            {
                title: "Building Accessible Web Applications",
                slug: "building-accessible-web-apps",
                content: "Web accessibility ensures your application can be used by everyone, including people with disabilities. It's not just ethical — it's often legally required.\n\nKey principles (POUR):\n- Perceivable: Information must be presentable in ways users can perceive\n- Operable: Interface components must be operable by all users\n- Understandable: Information and UI operation must be understandable\n- Robust: Content must be interpreted reliably by assistive technologies\n\nPractical steps:\n1. Use semantic HTML elements (nav, main, article, button)\n2. Add ARIA labels where semantic HTML isn't enough\n3. Ensure keyboard navigation works throughout\n4. Maintain color contrast ratios of at least 4.5:1\n5. Provide alt text for all meaningful images\n6. Test with screen readers (NVDA, VoiceOver)\n7. Use tools like axe-core for automated testing",
                excerpt: "Make your web application usable by everyone with these essential accessibility practices.",
                author: priya._id,
                category: "Frontend",
                tags: ["accessibility", "html", "ux"],
                coverImage: "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?auto=format&fit=crop&w=800&q=80",
                readTime: 7,
                views: 289
            },
            {
                title: "CI/CD Pipeline Design with GitHub Actions",
                slug: "cicd-pipeline-github-actions",
                content: "A well-designed CI/CD pipeline automates your path from code commit to production deployment.\n\nGitHub Actions workflow structure:\n```yaml\nname: Deploy\non:\n  push:\n    branches: [main]\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with: { node-version: '20' }\n      - run: npm ci\n      - run: npm test\n\n  deploy:\n    needs: test\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: docker build -t app .\n      - run: docker push registry/app:latest\n```\n\nBest practices:\n1. Run tests before deployment\n2. Cache dependencies between runs\n3. Use matrix builds for multi-platform testing\n4. Separate build and deploy jobs\n5. Use environment secrets for credentials\n6. Add linting and type checking stages",
                excerpt: "Automate your deployment workflow from code commit to production with GitHub Actions.",
                author: marcus._id,
                category: "DevOps",
                tags: ["ci-cd", "github-actions", "automation"],
                coverImage: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=800&q=80",
                readTime: 8,
                views: 401
            },
            {
                title: "Introduction to Machine Learning Algorithms",
                slug: "intro-machine-learning-algorithms",
                content: "Machine learning algorithms enable computers to learn from data and make predictions. Here is an overview of the most important categories:\n\nSupervised Learning:\n- Linear Regression: Predicts continuous values by fitting a line\n- Logistic Regression: Binary classification using sigmoid function\n- Decision Trees: Tree-like model of decisions\n- Random Forest: Ensemble of decision trees\n- SVM: Finds optimal hyperplane for classification\n\nUnsupervised Learning:\n- K-Means Clustering: Groups data into K clusters\n- PCA: Reduces dimensionality while preserving variance\n- DBSCAN: Density-based clustering\n\nChoosing the right algorithm depends on:\n1. Type of problem (classification vs regression vs clustering)\n2. Size and quality of your dataset\n3. Interpretability requirements\n4. Training time constraints\n5. Accuracy requirements",
                excerpt: "A comprehensive overview of the most important machine learning algorithms and when to use each.",
                author: marcus._id,
                category: "AI/ML",
                tags: ["machine-learning", "algorithms", "python"],
                coverImage: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
                readTime: 12,
                views: 754
            },
        ];
        await Article.create(articleData);

        // ─── DOUBTS ────────────────────────────────────────────────────
        console.log("Seeding doubts...");
        const doubtData = [];
        const doubtQuestions = [
            { q: "Why do we use `useEffect` instead of putting the logic directly in the component body?", resolved: true },
            { q: "Can someone explain the difference between `let`, `const`, and `var` in JavaScript?", resolved: false },
            { q: "How does MongoDB handle relationships compared to SQL foreign keys?", resolved: true },
            { q: "What exactly happens behind the scenes when we call `express.json()` middleware?", resolved: false },
            { q: "Why is the event loop important for understanding Node.js performance?", resolved: false },
            { q: "How do you handle authentication tokens securely in a React application?", resolved: true },
        ];

        for (const student of students.slice(0, 4)) {
            const enrolledCourses = await Enrollment.find({ student: student._id }).limit(2);
            for (const enrollment of enrolledCourses) {
                const courseModules = await Module.find({ courseId: enrollment.course }).limit(1);
                if (courseModules.length === 0) continue;
                const moduleLessons = await Lesson.find({ module: courseModules[0]._id }).limit(1);
                if (moduleLessons.length === 0) continue;

                const doubtEntry = doubtQuestions[Math.floor(Math.random() * doubtQuestions.length)];
                const replies = doubtEntry.resolved ? [{
                    user: sarah._id,
                    name: sarah.fullName,
                    text: "Great question! This concept is fundamental to understanding the framework. Let me explain...",
                    createdAt: new Date()
                }] : [];

                doubtData.push({
                    student: student._id,
                    course: enrollment.course,
                    lesson: moduleLessons[0]._id,
                    timestamp: Math.floor(Math.random() * 600),
                    question: doubtEntry.q,
                    isResolved: doubtEntry.resolved,
                    replies
                });
            }
        }
        await Doubt.create(doubtData);

        // ─── PRACTICE SETS ─────────────────────────────────────────────
        console.log("Seeding practice sets...");
        const practiceData = [];
        for (const student of students.slice(0, 3)) {
            const enrolled = await Enrollment.find({ student: student._id }).limit(1);
            if (enrolled.length === 0) continue;
            const course = await Course.findById(enrolled[0].course);

            practiceData.push({
                student: student._id,
                course: enrolled[0].course,
                courseTitle: course.title,
                type: "MCQ",
                difficulty: "Intermediate",
                questions: [
                    { questionText: "What does REST stand for in web development?", options: ["Representational State Transfer", "Remote Execution Service Template", "Resource Entity State Transition", "Reliable Endpoint System Transfer"], correctOptionIndex: 0, correctAnswer: "Representational State Transfer" },
                    { questionText: "Which HTTP method is used to update an existing resource?", options: ["GET", "POST", "PUT", "DELETE"], correctOptionIndex: 2, correctAnswer: "PUT" },
                    { questionText: "What is the purpose of middleware in Express.js?", options: ["To serve static files", "To process requests before they reach route handlers", "To create database schemas", "To manage frontend state"], correctOptionIndex: 1, correctAnswer: "To process requests before they reach route handlers" },
                ],
                isCompleted: true,
                overallScore: 85
            });
        }
        if (practiceData.length > 0) {
            await PracticeSet.create(practiceData);
        }

        console.log("\n--- Seed Complete ---");
        console.log(`Users: ${users.length}`);
        console.log(`Courses: ${courses.length}`);
        console.log(`Modules: ${allModules.length}`);
        console.log(`Lessons: ${allLessons.length}`);
        console.log(`Enrollments: ${enrollmentData.length}`);
        console.log(`Articles: ${articleData.length}`);
        console.log(`Doubts: ${doubtData.length}`);
        console.log(`Practice Sets: ${practiceData.length}`);
        console.log("\nAccounts (all passwords: password123):");
        users.forEach(u => console.log(`  ${u.role.padEnd(12)} ${u.email}`));

    } catch (error) {
        console.error("Failed to seed database:", error);
    } finally {
        await mongoose.connection.close();
        console.log("Database connection closed.");
        process.exit(0);
    }
};

seedDatabase();
