
const cors = require("cors");
const express = require("express");

const app = express();

// Allow frontend to communicate with backend
app.use(cors({
    origin: "http://127.0.0.1:5500"
}));

// Allow server to receive JSON
app.use(express.json());

// GET route
app.get("/", (req, res) => {
    res.send("Exam Study Planner Server is running!");
});

// POST route
app.post("/generate-plan", (req, res) => {

    const subject = req.body.subject;
    const syllabus = req.body.syllabus;

    res.json({
        message: "Syllabus received successfully!",
        subject: subject,
        syllabus: syllabus
    });

});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});

