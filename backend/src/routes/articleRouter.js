import express from "express";
import { getAllArticles, getArticleBySlug } from "../controllers/articleController.js";

const articleRouter = express.Router();

articleRouter.get("/", getAllArticles);
articleRouter.get("/:slug", getArticleBySlug);

export default articleRouter;
