
// =====================================
// 1. LOAD SAVED DATA
// =====================================

// Get previously saved exams and tasks
function loadData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

let exams = loadData("exams");
let dailyTasks = loadData("dailyTasks");

// =====================================
// 2. SAVE DATA
// =====================================

function saveData() {
    localStorage.setItem("exams", JSON.stringify(exams));
    localStorage.setItem("dailyTasks", JSON.stringify(dailyTasks));
}

// =====================================
// 3. DATE FUNCTIONS
// =====================================

// Get today's date in YYYY-MM-DD format
function getToday() {
    let today = new Date();

    return today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
}

// Convert date into readable format
function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}

// Calculate days left
function getDaysLeft(date) {
    let today = new Date(getToday() + "T00:00:00");
    let examDate = new Date(date + "T00:00:00");

    return Math.round(
        (examDate - today) / (1000 * 60 * 60 * 24)
    );
}

// =====================================
// 4. SHOW INLINE ERROR
// =====================================

function showError(message) {
    let error = document.getElementById("formError");

    error.textContent = message;
    error.classList.add("show");
}

function clearError() {
    let error = document.getElementById("formError");

    error.textContent = "";
    error.classList.remove("show");
}

// =====================================
// 5. ADD EXAM
// =====================================

function addExam() {

    clearError();

    // Get values from input fields
    let subject = document.getElementById("subject").value.trim();
    let examDate = document.getElementById("examDate").value;
    let syllabus = document.getElementById("syllabus").value;

    // Convert syllabus into topic array
    let topics = syllabus.split(",")
        .map(topic => topic.trim())
        .filter(topic => topic !== "");

    // Check empty fields
    if (subject === "" || examDate === "" || topics.length === 0) {
        showError("Please enter your subject, exam date and syllabus topics.");
        return;
    }

    // Check exam date
    if (getDaysLeft(examDate) <= 0) {
        showError("Please select a future exam date.");
        return;
    }

    // Store exam information
    let exam = {
        subject: subject,
        date: examDate,
        topics: topics
    };

    exams.push(exam);

    saveData();

    displayExams();

    // Clear the form
    document.getElementById("examForm").reset();
}

// =====================================
// 6. DISPLAY EXAM CARDS
// =====================================


function displayExams() {

    let list = document.getElementById("examList");

    list.innerHTML = "";

    // Show empty message
    if (exams.length === 0) {

        list.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📚</div>
                <p>No exams added yet.</p>
                <p>Start by adding your first exam!</p>
            </div>
        `;

        updateDashboard();
        return;
    }

    // Sort exams by date
    let sortedExams = [...exams].sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    sortedExams.forEach(exam => {

        let daysLeft = getDaysLeft(exam.date);

        let card = document.createElement("div");
        card.className = "exam-card";

        let heading = document.createElement("h3");
        heading.textContent = exam.subject;

        let date = document.createElement("p");
        date.textContent = "📅 Exam Date: " + formatDate(exam.date);

        let topics = document.createElement("p");
        topics.textContent = "📖 " + exam.topics.length + " syllabus topics";

        let badge = document.createElement("span");
        badge.className = "days-badge";
        badge.textContent = daysLeft + " days left";

        if (daysLeft <= 3) {
            badge.classList.add("exam-badge");
        }

        // Delete button
        let deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑 Delete Plan";
        deleteButton.className = "delete-plan-btn";

        deleteButton.addEventListener("click", function() {
            let index = exams.indexOf(exam);
            deleteExam(index);
        });

        card.appendChild(heading);
        card.appendChild(date);
        card.appendChild(topics);
        card.appendChild(badge);
        card.appendChild(deleteButton);

        list.appendChild(card);
    });

    updateDashboard();
}


// Delete an existing exam and its daily tasks
function deleteExam(index) {

    if (index < 0 || index >= exams.length) {
        return;
    }

    let subject = exams[index].subject;

    let confirmDelete = confirm(
        "Are you sure you want to delete the " +
        subject + " study plan?"
    );

    if (!confirmDelete) {
        return;
    }

    // Remove the selected exam
    exams.splice(index, 1);

    // Remove daily tasks belonging to this subject
    dailyTasks = dailyTasks.filter(
        task => task.subject !== subject
    );

    // Save updated information
    saveData();

    // Refresh the page sections
    displayExams();
    displayStudyPlan();

    // Clear AI plan display
    let aiOutput = document.getElementById("aiStudyPlan");

    if (aiOutput) {
        aiOutput.innerHTML = "";
    }

    alert("Study plan deleted successfully!");
}

// =====================================
// 7. GENERATE DAILY STUDY PLAN
// =====================================

function generatePlan() {

    // Keep already completed tasks when regenerating
    let previousTasks = new Map();

    dailyTasks.forEach(task => {
        let key = task.subject + "|" + task.topic + "|" +
            task.date + "|" + task.type;

        previousTasks.set(key, task.completed);
    });

    dailyTasks = [];

    exams.forEach(exam => {

        let daysLeft = getDaysLeft(exam.date);

        if (daysLeft <= 0) {
            return;
        }

        // Reserve the day before the exam for revision
        let studyDays = Math.max(1, daysLeft - 1);

        // Distribute syllabus topics across study days
        exam.topics.forEach((topic, index) => {

            let studyDay = Math.floor(
                index * studyDays / exam.topics.length
            );

            let taskDate = new Date(
                getToday() + "T00:00:00"
            );

            taskDate.setDate(taskDate.getDate() + studyDay);

            let dateKey = taskDate.getFullYear() + "-" +
                String(taskDate.getMonth() + 1).padStart(2, "0") + "-" +
                String(taskDate.getDate()).padStart(2, "0");

            let key = exam.subject + "|" + topic + "|" +
                dateKey + "|topic";

            dailyTasks.push({
                subject: exam.subject,
                topic: topic,
                date: dateKey,
                type: "topic",
                completed: previousTasks.get(key) || false
            });
        });

        // Add revision day
        let revisionDate = new Date(exam.date + "T00:00:00");

        revisionDate.setDate(revisionDate.getDate() - 1);

        let revisionKey = revisionDate.getFullYear() + "-" +
            String(revisionDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(revisionDate.getDate()).padStart(2, "0");

        let revisionTaskKey = exam.subject + "|Revision|" +
            revisionKey + "|revision";

        dailyTasks.push({
            subject: exam.subject,
            topic: "Revision",
            date: revisionKey,
            type: "revision",
            completed: previousTasks.get(revisionTaskKey) || false
        });

        // Add exam day
        dailyTasks.push({
            subject: exam.subject,
            topic: "Exam Day",
            date: exam.date,
            type: "exam",
            completed: false
        });

    });

    // Save and display the generated plan
    saveData();

    displayStudyPlan();
}

// =====================================
// 8. UPDATE DASHBOARD
// =====================================

function updateDashboard() {

    // Count completed study and revision tasks
    let activeTasks = dailyTasks.filter(
        task => task.type !== "exam"
    );

    let completed = activeTasks.filter(
        task => task.completed
    ).length;

    let total = activeTasks.length;

    let progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalExams").textContent =
        exams.length;

    document.getElementById("completedTasks").textContent =
        completed + " / " + total;

    document.getElementById("progressPercent").textContent =
        progress + "%";
}

// =====================================
// 9. DISPLAY DAILY STUDY TIMELINE
// =====================================

function displayStudyPlan() {

    let output = document.getElementById("studyPlan");

    output.innerHTML = "";

    let today = getToday();

    // Count study and revision tasks
    let activeTasks = dailyTasks.filter(
        task => task.type !== "exam"
    );

    let completed = activeTasks.filter(
        task => task.completed
    ).length;

    let total = activeTasks.length;

    let progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    // Show empty message if no plan exists
    if (dailyTasks.length === 0) {

        output.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📝</div>
                <p>Your study plan is waiting!</p>
                <p>Add an exam and generate your daily plan.</p>
            </div>
        `;

        updateDashboard();
        return;
    }

    // Progress section
    let progressSection = document.createElement("div");

    progressSection.className = "progress-section";

    progressSection.innerHTML = `
        <h3>My Study Progress</h3>

        <p>${completed} out of ${total} tasks completed</p>

        <div class="progress-container"
             role="progressbar"
             aria-label="Study progress"
             aria-valuemin="0"
             aria-valuemax="100"
             aria-valuenow="${progress}">

            <div class="progress-bar"
                 style="width: ${progress}%">
            </div>

        </div>

        <p>${progress}% completed</p>
    `;

    output.appendChild(progressSection);

    // Find overdue tasks
    let behindTasks = activeTasks.filter(task => {
        return task.date < today && !task.completed;
    });

    // Display warning
    if (behindTasks.length > 0) {

        let warning = document.createElement("div");

        warning.className = "warning";

        warning.textContent =
            "⚠️ You are behind schedule! " +
            behindTasks.length +
            " task(s) are still pending.";

        output.appendChild(warning);
    }

    // Sort all timeline events by date
    let sortedTasks = [...dailyTasks].sort((a, b) => {
        return a.date.localeCompare(b.date);
    });

    // Create timeline
    let timeline = document.createElement("div");

    timeline.className = "timeline";

    sortedTasks.forEach(task => {

        let item = document.createElement("div");

        // Different style for topic, revision and exam
        item.className = "timeline-item " + task.type;

        // Highlight today's events
        if (task.date === today) {
            item.classList.add("today");
        }

        // Display date
        let dateHeading = document.createElement("div");

        dateHeading.className = "timeline-date";

        dateHeading.textContent = formatDate(task.date);

        // Highlight today
        if (task.date === today) {

            let todayBadge = document.createElement("span");

            todayBadge.className = "today-label";
            todayBadge.textContent = "TODAY";

            dateHeading.appendChild(todayBadge);
        }

        item.appendChild(dateHeading);

        // Subject name
        let heading = document.createElement("h3");

        heading.textContent = task.subject;

        item.appendChild(heading);

        // Topic task
        if (task.type === "topic") {

            let list = document.createElement("ul");

            let li = document.createElement("li");

            let label = document.createElement("label");

            let checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = task.completed;

            checkbox.setAttribute(
                "aria-label",
                task.subject + ": " + task.topic
            );

            checkbox.addEventListener("change", () => {
                task.completed = checkbox.checked;

                saveData();
                displayStudyPlan();
            });

            let text = document.createElement("span");

            text.textContent = task.topic;

            label.appendChild(checkbox);
            label.appendChild(text);

            li.appendChild(label);
            list.appendChild(li);

            item.appendChild(list);
        }

        // Revision task
        else if (task.type === "revision") {

            let badge = document.createElement("span");

            badge.className = "event-badge";
            badge.textContent = "REVISION DAY";

            item.appendChild(badge);

            let label = document.createElement("label");

            label.style.marginTop = "12px";

            let checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = task.completed;

            checkbox.setAttribute(
                "aria-label",
                "Complete revision for " + task.subject
            );

            checkbox.addEventListener("change", () => {
                task.completed = checkbox.checked;

                saveData();
                displayStudyPlan();
            });

            let text = document.createElement("span");

            text.textContent = "Revise " + task.subject + " syllabus";

            label.appendChild(checkbox);
            label.appendChild(text);

            item.appendChild(label);
        }
        

        // Exam day
        else if (task.type === "exam") {

            let badge = document.createElement("span");

            badge.className = "event-badge";
            badge.textContent = "EXAM DAY 🎓";

            item.appendChild(badge);
        }

        timeline.appendChild(item);
    });

    output.appendChild(timeline);

    updateDashboard();
}

// =====================================
// 10. CONNECT FORM TO JAVASCRIPT
// =====================================

// Prevent the page from refreshing when submitting
document.getElementById("examForm").addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        addExam();
    }
);

// =====================================
// 11. LOAD SAVED DATA ON PAGE OPEN
// =====================================

displayExams();
displayStudyPlan();

async function testBackend() {

    const response = await fetch("http://localhost:3000/generate-plan", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },
        

        body: JSON.stringify({
            subject: "Python",
            syllabus: "Loops, Functions, Lists",
            examDate: "2027-01-15"
        })
    });

    const data = await response.json();

    console.log(data);
}

async function generateAIPlan() {

    const output = document.getElementById("aiStudyPlan");

    // Get values from the form
    const formSubject = document.getElementById("subject").value.trim();
    const formSyllabus = document.getElementById("syllabus").value.trim();
    const formExamDate = document.getElementById("examDate").value;

    let subject, syllabus, examDate;

    // Use current form values if entered
    if (formSubject || formSyllabus || formExamDate) {

        if (!formSubject || !formSyllabus || !formExamDate) {
            output.textContent = "Please enter subject, syllabus and exam date.";
            return;
        }

        subject = formSubject;
        syllabus = formSyllabus;
        examDate = formExamDate;

    } 
    // Otherwise, use the most recently saved exam
    else if (exams.length > 0) {

        const lastExam = exams[exams.length - 1];

        subject = lastExam.subject;
        syllabus = lastExam.topics.join(", ");
        examDate = lastExam.date;

    } 
    else {
        output.textContent = "Please add an exam first.";
        return;
    }

    output.textContent = "✨ Gemini is creating your study plan...";

    try {

        const response = await fetch("http://localhost:3000/generate-plan", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                subject: subject,
                syllabus: syllabus,
                examDate: examDate
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }
displayAIPlan(data.studyPlan);

    } 
    catch (error) {

        console.error(error);

        output.textContent = "Could not generate AI plan: " + error.message;

    }

function displayAIPlan(plan) {

    const output = document.getElementById("aiStudyPlan");

    // Clear previous plan
    output.innerHTML = "";

    // Add main title
    const title = document.createElement("h2");
    title.className = "ai-title";
    title.textContent = "✨ Your AI Study Plan";
    output.appendChild(title);

    // Split AI response into separate lines
    const lines = plan.split("\n");

    lines.forEach(line => {

        line = line.trim();

        if (!line) return;

        const item = document.createElement("div");

        // Week heading
        if (/^WEEK\s+\d+/i.test(line)) {
            item.className = "ai-week";
            item.textContent = "📚 " + line;
        }

        // Day heading
        else if (/^DAY\s+\d+/i.test(line)) {
            item.className = "ai-day";
            item.textContent = "📅 " + line;
        }

        // Revision heading
        else if (/^REVISION/i.test(line)) {
            item.className = "ai-revision";
            item.textContent = "🔄 " + line;
        }

        // Exam day heading
        else if (/^EXAM DAY/i.test(line)) {
            item.className = "ai-exam";
            item.textContent = "🎯 " + line;
        }

        // Other study tasks
        else {
            item.className = "ai-task";
            item.textContent = "✓ " + line;
        }

        output.appendChild(item);

    });

    output.classList.add("ai-plan-output");
}

}


