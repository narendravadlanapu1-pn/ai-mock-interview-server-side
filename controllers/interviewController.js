import Groq from "groq-sdk";
import Interview from "../models/Interview.js";

let groq;

function getGroq() {
  if (!groq) {
    groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groq;
}

// Generate questions for a role
export const generateQuestions = async (req, res) => {
  const { role } = req.body;
  try {
    const client = getGroq();
    const completion = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a technical interviewer. Always respond with valid JSON only. No markdown, no backticks, no extra text.",
        },
        {
          role: "user",
          content: `Generate 5 technical interview questions for a ${role} position. Return ONLY this JSON array format: ["question1", "question2", "question3", "question4", "question5"]`,
        },
      ],
      temperature: 0.7,
    });

    const text = completion.choices[0].message.content.trim();
    const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const questions = JSON.parse(clean);
    res.json({ questions });

  } catch (err) {
    console.error("Groq Error:", err.message);
    res.status(500).json({ message: err.message });
  }
};

// Evaluate a single answer
export const evaluateAnswer = async (req, res) => {
  const { question, answer, role } = req.body;
  try {
    const client = getGroq();
    const completion = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "You are a senior technical interviewer. Always respond with valid JSON only. No markdown, no backticks, no extra text.",
        },
        {
          role: "user",
          content: `Evaluate this interview answer.
Role: ${role}
Question: ${question}
Answer: ${answer}

Return ONLY this JSON format:
{"score": 7, "feedback": "overall feedback here", "strengths": ["point1", "point2"], "improve": ["point1", "point2"]}

Score must be 1 to 10.`,
        },
      ],
      temperature: 0.5,
    });

    const text = completion.choices[0].message.content.trim();
    const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const evaluation = JSON.parse(clean);
    res.json(evaluation);

  } catch (err) {
    console.error("Groq Error:", err.message);
    res.status(500).json({ message: err.message });
  }
};

// Save completed interview
export const saveInterview = async (req, res) => {
  const { role, questions } = req.body;
  try {
    const avgScore = Math.round(
      questions.reduce((sum, q) => sum + q.score, 0) / questions.length
    );
    const interview = await Interview.create({
      userId: req.user.id,
      role,
      questions,
      avgScore,
    });
    res.status(201).json(interview);
  } catch (err) {
    console.error("Save Error:", err.message);
    res.status(500).json({ message: err.message });
  }
};

// Get all interviews for logged-in user
export const getMyInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(interviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};