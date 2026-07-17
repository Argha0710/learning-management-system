import Article from "../models/articleModel.js";

export const getAllArticles = async (req, res) => {
    try {
        const { category, page = 1, limit = 20 } = req.query;
        const filter = { isPublished: true };
        if (category && category !== "All") {
            filter.category = category;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [articles, total] = await Promise.all([
            Article.find(filter)
                .populate("author", "fullName profilePhoto")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .lean(),
            Article.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            articles,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit))
        });
    } catch (error) {
        console.error("getAllArticles error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const getArticleBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const article = await Article.findOne({ slug, isPublished: true })
            .populate("author", "fullName profilePhoto");

        if (!article) {
            return res.status(404).json({ success: false, message: "Article not found" });
        }

        article.views += 1;
        await article.save();

        return res.status(200).json({ success: true, article });
    } catch (error) {
        console.error("getArticleBySlug error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const createArticle = async (req, res) => {
    try {
        const { title, content, excerpt, category, tags, coverImage, readTime } = req.body;

        if (!title || !content) {
            return res.status(400).json({ success: false, message: "Title and content are required" });
        }

        const slug = title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim() + '-' + Date.now();

        const article = await Article.create({
            title,
            slug,
            content,
            excerpt: excerpt || content.substring(0, 200),
            author: req.user._id,
            category: category || "Backend",
            tags: tags || [],
            coverImage: coverImage || "",
            readTime: readTime || Math.ceil(content.split(/\s+/).length / 200)
        });

        return res.status(201).json({ success: true, message: "Article created successfully", article });
    } catch (error) {
        console.error("createArticle error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const deleteArticle = async (req, res) => {
    try {
        const { id } = req.params;
        const article = await Article.findById(id);

        if (!article) {
            return res.status(404).json({ success: false, message: "Article not found" });
        }

        if (article.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Not authorized to delete this article" });
        }

        await Article.findByIdAndDelete(id);
        return res.status(200).json({ success: true, message: "Article deleted successfully" });
    } catch (error) {
        console.error("deleteArticle error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};
