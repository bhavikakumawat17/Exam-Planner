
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
Create a simple, realistic day-by-day study plan.

Subject: ${subject}
Syllabus: ${syllabus}
Exam Date: ${examDate}

Follow these formatting rules:

1. Use plain text only.
2. Do not use Markdown symbols like **, ###, or ---.
3. Put each heading on a separate line.
4. Use clear headings such as:
   STUDY PLAN
   DAILY ROUTINE
   WEEK 1
   DAY 1
   DAY 2
   REVISION
   EXAM DAY
5. Put every daily task on a new line.
6. Keep the plan simple and realistic.
7. Include revision before the exam.
`;
       
       
        
       let response;

try {
    response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt
    });
} catch (error) {
    console.log("First model failed. Trying fallback...");

    response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
    });
}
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
