import express from "express";
import { generateQuestions, evaluateAnswer, saveInterview, getMyInterviews } from "../controllers/interviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/generate", protect, generateQuestions);
router.post("/evaluate", protect, evaluateAnswer);
router.post("/save", protect, saveInterview);
router.get("/my", protect, getMyInterviews);

export default router;