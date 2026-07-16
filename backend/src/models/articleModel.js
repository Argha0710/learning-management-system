import mongoose from "mongoose";

const articleSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        maxlength: 200
    },
    slug: {
        type: String,
        required: true,
        unique: true
    },
    content: {
        type: String,
        required: true
    },
    excerpt: {
        type: String,
        maxlength: 500
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    category: {
        type: String,
        enum: ["Backend", "Frontend", "Database", "DevOps", "Security", "AI/ML", "Career", "Architecture"],
        default: "Backend"
    },
    tags: [String],
    coverImage: {
        type: String,
        default: ""
    },
    readTime: {
        type: Number,
        default: 5
    },
    isPublished: {
        type: Boolean,
        default: true
    },
    views: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

articleSchema.index({ category: 1 });
articleSchema.index({ isPublished: 1 });

export default mongoose.model("Article", articleSchema);
