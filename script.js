
// Store all exam details
let exams = [];

// Function to add an exam
function addExam() {

    // Get values from input boxes
    let subject = document.getElementById("subject").value.trim();
    let examDate = document.getElementById("examDate").value;
    let syllabus = document.getElementById("syllabus").value;

    // Convert syllabus into an array of topics
    let topics = syllabus.split(",").map(topic => topic.trim()).filter(topic => topic !== "");

    // Check if inputs are empty
    if (subject === "" || examDate === "" || topics.length === 0) {
        alert("Please fill all the details!");
        return;
    }

    // Get today's date
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    // Convert exam date into date object
    let date = new Date(examDate + "T00:00:00");

    // Check if exam date is valid
    if (date <= today) {
        alert("Please enter a future exam date!");
        return;
    }

    // Store exam information
    let exam = {
        subject: subject,
        date: examDate,
        topics: topics
    };

    // Add exam to array
    exams.push(exam);

    // Display added exams
    displayExams();

    // Clear input boxes
    document.getElementById("subject").value = "";
    document.getElementById("examDate").value = "";
    document.getElementById("syllabus").value = "";
}


// Function to display exams
function displayExams() {

    let list = document.getElementById("examList");

    // Clear previous list
    list.innerHTML = "";

    // Display every exam
    exams.forEach(exam => {

        let li = document.createElement("li");

        li.textContent =
            exam.subject + " - Exam Date: " + exam.date;

        list.appendChild(li);
    });
}


// Function to generate daily study plan
function generatePlan() {

    let output = document.getElementById("studyPlan");

    // Check if exams are added
    if (exams.length === 0) {
        alert("Please add an exam first!");
        return;
    }

    // Create an empty daily plan
    let plan = {};

    // Sort exams according to exam dates
    let sortedExams = [...exams].sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    // Today's date
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    // Process each subject
    sortedExams.forEach(exam => {

        let examDay = new Date(exam.date + "T00:00:00");

        // Calculate days available before exam
        let days = Math.round(
            (examDay - today) / (1000 * 60 * 60 * 24)
        );

        // Keep the last day for revision
        let studyDays = Math.max(1, days - 1);

        // Distribute topics across study days
        exam.topics.forEach((topic, index) => {

            // Find the day for this topic
            let dayNumber = Math.floor(
                index * studyDays / exam.topics.length
            );

            let studyDate = new Date(today);

            studyDate.setDate(
                today.getDate() + dayNumber
            );

            // Convert date into string
            let dateString =
                studyDate.getFullYear() + "-" +
                String(studyDate.getMonth() + 1).padStart(2, "0") + "-" +
                String(studyDate.getDate()).padStart(2, "0");

            // Create date entry if it does not exist
            if (!plan[dateString]) {
                plan[dateString] = [];
            }

            // Add topic to daily plan
            plan[dateString].push(
                exam.subject + ": " + topic
            );
        });

        // Add revision day before exam
        let revisionDate = new Date(examDay);
        revisionDate.setDate(examDay.getDate() - 1);

        let revisionString =
            revisionDate.getFullYear() + "-" +
            String(revisionDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(revisionDate.getDate()).padStart(2, "0");

        if (!plan[revisionString]) {
            plan[revisionString] = [];
        }

        plan[revisionString].push(
            "Revise " + exam.subject + " syllabus"
        );

        // Add exam day
        if (!plan[exam.date]) {
            plan[exam.date] = [];
        }

        plan[exam.date].push(
            "📝 " + exam.subject + " EXAM DAY!"
        );
    });

    // Display generated daily plan
    output.innerHTML = "";

    // Sort dates
    let dates = Object.keys(plan).sort();

    dates.forEach(date => {

        let card = document.createElement("div");

        // Add special styling for exam days
        if (plan[date].some(task => task.includes("EXAM DAY"))) {
            card.className = "plan-card exam-day";
        } else {
            card.className = "plan-card";
        }

        // Display date
        let heading = document.createElement("h3");
        heading.textContent = date;

        card.appendChild(heading);

        // Display all tasks for this date
        plan[date].forEach(task => {

            let paragraph = document.createElement("p");
            paragraph.textContent = "📌 " + task;

            card.appendChild(paragraph);
        });

        output.appendChild(card);
    });
}
