import PracticeSet from "../models/practiceSetModel.js";
import Course from "../models/courseModel.js";
import { callOpenRouterFromController } from "../controllers/quizController.js";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || "meta-llama/llama-3-8b-instruct:free";

export const generatePracticeSet = async (req, res) => {
    try {
        const { courseId, type, difficulty } = req.body;

        if (!courseId || !type || !difficulty) {
            return res.status(400).json({ success: false, message: "courseId, type, and difficulty are required" });
        }

        if (!["MCQ", "Theory", "Coding"].includes(type)) {
            return res.status(400).json({ success: false, message: "type must be MCQ, Theory, or Coding" });
        }

        const course = await Course.findById(courseId).select("title description");
        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }

        let mockQuestions = [];

        if (OPENROUTER_API_KEY) {
            try {
                const prompt = `Generate 5 ${difficulty}-level ${type === "MCQ" ? "multiple-choice" : type === "Theory" ? "theory/essay" : "coding"} questions about the following course: "${course.title} - ${(course.description || "").substring(0, 500)}".
${type === "MCQ" ? `Return ONLY valid JSON:
{ "questions": [{ "questionText": "string", "options": ["A","B","C","D"], "correctOptionIndex": 0, "explanation": "string" }] }` : ""}
${type === "Theory" ? `Return ONLY valid JSON:
{ "questions": [{ "questionText": "string", "idealKeywords": ["keyword1","keyword2","keyword3"] }] }` : ""}
${type === "Coding" ? `Return ONLY valid JSON:
{ "questions": [{ "questionText": "string", "correctAnswer": "code that solves the problem" }] }` : ""}`;

                const systemPrompt = "You are an expert technical educator. Generate high-quality practice questions. Always respond with valid JSON only, no markdown.";
                const text = await callOpenRouterFromController(systemPrompt, prompt);

                if (text) {
                    const cleanText = text.replace(/```json/gi, "").replace(/```/g, "").trim();
                    const parsed = JSON.parse(cleanText);
                    mockQuestions = parsed.questions || [];
                }
            } catch (aiErr) {
                console.error("AI practice generation failed, using fallback:", aiErr.message);
            }
        }

        if (mockQuestions.length === 0) {
            mockQuestions = generateFallbackQuestions(type, difficulty, course.title);
        }

        const practiceSet = await PracticeSet.create({
            student: req.user._id,
            course: courseId,
            courseTitle: course.title,
            type,
            difficulty,
            questions: mockQuestions,
            isCompleted: false,
            overallScore: null
        });

        // Prepare safe response - exclude correct answers and evaluation data
        const safePracticeSet = {
            ...practiceSet.toObject(),
            questions: practiceSet.questions.map(q => {
                const qObj = q.toObject();
                // Only return question details, not correct answers or AI evaluation
                if (practiceSet.type === "MCQ") {
                    return { questionText: qObj.questionText, options: qObj.options };
                } else if (practiceSet.type === "Theory") {
                    return { questionText: qObj.questionText };
                } else {
                    return { questionText: qObj.questionText };
                }
            })
        };

        return res.status(201).json({ success: true, practiceSet: safePracticeSet });
    } catch (error) {
        console.error("generatePracticeSet error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const submitPracticeSet = async (req, res) => {
    try {
        const { id } = req.params;
        const { answers } = req.body;

        const practiceSet = await PracticeSet.findOne({ _id: id, student: req.user._id });
        if (!practiceSet) {
            return res.status(404).json({ success: false, message: "Practice set not found" });
        }

        if (practiceSet.isCompleted) {
            return res.status(400).json({ success: false, message: "This practice set is already completed" });
        }

        let score = 0;
        const evaluatedQuestions = practiceSet.questions.map((q, idx) => {
            const answer = answers[idx] || "";

            if (practiceSet.type === "MCQ") {
                const isCorrect = parseInt(answer) === q.correctOptionIndex;
                return { ...q.toObject(), studentResponse: answer, isCorrect };
            } else if (practiceSet.type === "Theory") {
                const answerLower = (answer || "").toLowerCase();
                let matchedKeywords = [];
                (q.idealKeywords || []).forEach(kw => {
                    if (answerLower.includes(kw.toLowerCase())) matchedKeywords.push(kw);
                });
                const ratio = q.idealKeywords?.length ? matchedKeywords.length / q.idealKeywords.length : 0;
                const itemScore = Math.round(ratio * 100);
                let feedback = "";
                if (itemScore >= 80) feedback = `Excellent answer covering: ${matchedKeywords.join(", ")}.`;
                else if (itemScore >= 40) feedback = `Good attempt. You covered: ${matchedKeywords.join(", ")}. Missing: ${(q.idealKeywords || []).filter(k => !matchedKeywords.includes(k)).join(", ")}.`;
                else feedback = `Review recommended. Key terms: ${(q.idealKeywords || []).join(", ")}.`;
                return { ...q.toObject(), studentResponse: answer, aiGrade: itemScore, aiFeedback: feedback };
            } else {
                const code = answer || "";
                const hasNext = code.includes("next()") || code.includes("next");
                const hasReqRes = code.includes("req") && code.includes("res");
                const isCorrect = hasNext && hasReqRes;
                return { ...q.toObject(), studentResponse: answer, isCorrect };
            }
        });

        if (practiceSet.type === "MCQ") {
            const correctCount = evaluatedQuestions.filter(q => q.isCorrect).length;
            score = Math.round((correctCount / evaluatedQuestions.length) * 100);
        } else if (practiceSet.type === "Theory") {
            score = Math.round(evaluatedQuestions.reduce((acc, curr) => acc + (curr.aiGrade || 0), 0) / evaluatedQuestions.length);
        } else {
            const correctCount = evaluatedQuestions.filter(q => q.isCorrect).length;
            score = Math.round((correctCount / evaluatedQuestions.length) * 100);
        }

        practiceSet.questions = evaluatedQuestions;
        practiceSet.isCompleted = true;
        practiceSet.overallScore = score;
        await practiceSet.save();

        // Prepare safe response - exclude correct answers and evaluation data
        const safePracticeSet = {
            ...practiceSet.toObject(),
            overallScore: score,
            questions: practiceSet.questions.map(q => {
                const qObj = q.toObject();
                if (practiceSet.type === "MCQ") {
                    return { questionText: qObj.questionText, options: qObj.options };
                } else if (practiceSet.type === "Theory") {
                    return { questionText: qObj.questionText };
                } else {
                    return { questionText: qObj.questionText };
                }
            })
        };

        return res.status(200).json({ success: true, practiceSet: safePracticeSet });
    } catch (error) {
        console.error("submitPracticeSet error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const getMyPracticeSets = async (req, res) => {
    try {
        const practiceSets = await PracticeSet.find({ student: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50);

        return res.status(200).json({ success: true, practiceSets });
    } catch (error) {
        console.error("getMyPracticeSets error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

function generateFallbackQuestions(type, difficulty, courseTitle) {
    if (type === "MCQ") {
        return [
            {
                questionText: `What is a key principle of ${difficulty}-level ${courseTitle}?`,
                options: ["Scalability", "Simplicity", "Complexity", "Redundancy"],
                correctOptionIndex: 0,
                explanation: "Scalability is a fundamental principle in modern software architecture."
            },
            {
                questionText: `Which pattern is most relevant for ${difficulty}-level ${courseTitle}?`,
                options: ["Singleton", "Observer", "Factory", "All of the above"],
                correctOptionIndex: 3,
                explanation: "Design patterns are fundamental to software architecture."
            },
            {
                questionText: `What is the primary goal of testing in ${courseTitle}?`,
                options: ["Finding bugs", "Ensuring quality", "Writing code", "Reducing costs"],
                correctOptionIndex: 1,
                explanation: "Testing ensures the quality and reliability of software."
            }
        ];
    } else if (type === "Theory") {
        return [
            {
                questionText: `Describe the core architectural concepts covered in ${courseTitle} and explain why they matter at the ${difficulty} level.`,
                idealKeywords: ["architecture", "design", "patterns", "scalability", "performance"]
            }
        ];
    } else {
        return [
            {
                questionText: `Write a function that demonstrates a key concept from ${courseTitle}.`,
                correctAnswer: "function demo() { return 'implementation'; }"
            }
        ];
    }
}
