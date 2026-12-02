import { Quiz } from "../models/quiz.model.js";
import { Questions } from "../models/question.model.js";
import Module from "../models/moduleModel.js";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || "meta-llama/llama-3-8b-instruct:free";

export const callOpenRouterFromController = async (systemPrompt, userMessage) => {
    // Validate API key is configured
    if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY.startsWith("<") || OPENROUTER_API_KEY.includes("your_openrouter_api_key")) {
        throw new Error("OpenRouter API key not properly configured");
    }
    
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.CLIENT_URL || "http://localhost:5173",
            "X-Title": "AetherLMS"
        },
        body: JSON.stringify({
            model: OPENROUTER_MODEL,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userMessage }
            ],
            temperature: 0.7,
            max_tokens: 2048
        })
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`OpenRouter API error (${response.status}): ${errBody}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content;
};

export const checkQuiz = async (req, res) => {
    try {
        const moduleId = req.params.id;

        const quiz = await Quiz.findOne({
            userId: req.user._id,
            moduleId
        });

        return res.status(200).json({
            success: true,
            hasQuiz: !!quiz,
            quiz: quiz || null
        });
    } catch (error) {
        console.error("checkQuiz error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const generateQuiz = async (req, res) => {
    try {
        const { moduleId, content } = req.body;
        if (!moduleId || !content) {
            return res.status(400).json({ success: false, message: "moduleId and content are required" });
        }

        if (!OPENROUTER_API_KEY) {
            return res.status(503).json({ success: false, message: "AI quiz service is not configured. OPENROUTER_API_KEY is missing." });
        }

        const existingQuiz = await Quiz.findOne({
            userId: req.user._id,
            moduleId
        });

        if (existingQuiz && existingQuiz.questions.length > 0) {
            return res.status(200).json({
                success: true,
                message: "You already have a quiz for this module",
                quiz: existingQuiz
            });
        }

        const newQuiz = await Quiz.create({
            userId: req.user._id,
            moduleId
        });

        const prompt = `Generate 10 technical multiple-choice questions about the following course content: "${content.substring(0, 3000)}". Each question must have exactly 4 options. Return ONLY valid JSON in this exact format with no additional text or markdown:
{
  "questions": [
    {
      "question": "string",
      "options": ["option A", "option B", "option C", "option D"],
      "correctOption": "option A",
      "explanation": "string"
    }
  ]
}`;

        const text = await callOpenRouterFromController(
            "You are an expert technical quiz generator. Always respond with valid JSON only, no markdown formatting.",
            prompt
        );

        const cleanText = text
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

        let parsed;
        try {
            parsed = JSON.parse(cleanText);
        } catch (parseErr) {
            console.error("Failed to parse AI response:", parseErr.message);
            await Quiz.findByIdAndDelete(newQuiz._id);
            return res.status(500).json({ success: false, message: "Quiz could not be generated. Please try again." });
        }

        const generatedQuestions = parsed.questions || [];

        if (!Array.isArray(generatedQuestions) || generatedQuestions.length === 0) {
            await Quiz.findByIdAndDelete(newQuiz._id);
            return res.status(500).json({ success: false, message: "No questions were generated" });
        }

        const createdQuestions = [];
        for (const q of generatedQuestions) {
            const doc = await Questions.create({
                quizId: newQuiz._id,
                content: q.question,
                options: q.options,
                correctOption: q.correctOption,
                explanation: q.explanation
            });
            createdQuestions.push(doc);
        }

        const ids = createdQuestions.map((q) => q._id);
        await Quiz.findByIdAndUpdate(
            newQuiz._id,
            { $push: { questions: { $each: ids } } },
            { new: true }
        );

        await Module.findByIdAndUpdate(
            moduleId,
            { quiz: newQuiz._id },
            { new: true }
        );

        return res.status(201).json({
            success: true,
            message: "Quiz generated successfully"
        });
    } catch (error) {
        console.error("generateQuiz error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const getQuiz = async (req, res) => {
    try {
        const quizId = req.params.id;

        if (!quizId) {
            return res.status(400).json({ success: false, message: "Quiz ID is required" });
        }

        const quiz = await Quiz.findOne({
            _id: quizId,
            userId: req.user._id
        }).populate("questions");

        if (!quiz) {
            return res.status(404).json({ success: false, message: "Quiz not found" });
        }

        return res.status(200).json({
            success: true,
            quiz: {
                ...quiz.toObject(),
                questions: quiz.questions.map(q => {
                    const qObj = q.toObject();
                    // Remove correct answers from response
                    const { correctOption, correctOptionIndex, correctAnswer, ...safeQuestion } = qObj;
                    return safeQuestion;
                })
            }
        });
    } catch (error) {
        console.error("getQuiz error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const chatWithAI = async (req, res) => {
    try {
        const { message, context } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ success: false, message: "Message is required" });
        }

        if (!OPENROUTER_API_KEY) {
            return res.status(503).json({ success: false, message: "AI service is not configured." });
        }

        const systemPrompt = `You are AetherAI, a helpful educational assistant for the AetherLMS learning platform. You help students understand course concepts, explain technical topics, and answer questions about programming, databases, security, and software engineering. Be concise, accurate, and encouraging. If a student provides course context, use it to give relevant answers.`;

        const fullMessage = context
            ? `Course context: "${context.substring(0, 2000)}"\n\nStudent question: ${message}`
            : message;

        const reply = await callOpenRouterFromController(systemPrompt, fullMessage);

        return res.status(200).json({
            success: true,
            reply: reply || "I couldn't generate a response. Please try again."
        });
    } catch (error) {
        console.error("chatWithAI error:", error);
        return res.status(500).json({ success: false, message: "AI service unavailable. Please try again later." });
    }
};
