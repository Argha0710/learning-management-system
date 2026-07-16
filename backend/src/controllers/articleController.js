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
