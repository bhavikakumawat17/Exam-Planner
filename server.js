
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

const app = express();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.use(cors({
    origin: "http://127.0.0.1:5500"
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Exam Study Planner Server is running!");
});

// AI study plan route
app.post("/generate-plan", async (req, res) => {
    console.log("AI request received!");
    try {
        const { subject, syllabus, examDate } = req.body;

        if (!subject || !syllabus || !examDate) {
            return res.status(400).json({
                error: "Please provide subject, syllabus and exam date."
            });
        }

        const prompt = `
        Create a day-by-day study plan for a student.

        Subject: ${subject}
        Syllabus: ${syllabus}
        Exam Date: ${examDate}

        Divide the syllabus into daily tasks.
        Include revision before the exam.
        Keep the plan simple and realistic.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-3.8-flash",
            contents: prompt
        });
        console.log("Gemini response received!");

        res.json({
            studyPlan: response.text
        });

    } catch (error) {
    console.error("Gemini Error:", error);

    res.status(500).json({
        error: error.message
    });
}
});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
