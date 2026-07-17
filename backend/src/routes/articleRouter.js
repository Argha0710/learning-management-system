import express from "express";
import { getAllArticles, getArticleBySlug, createArticle, deleteArticle } from "../controllers/articleController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const articleRouter = express.Router();

articleRouter.get("/", getAllArticles);
articleRouter.get("/:slug", getArticleBySlug);
articleRouter.post("/", authenticate, authorize("instructor", "admin"), createArticle);
articleRouter.delete("/:id", authenticate, deleteArticle);

export default articleRouter;
