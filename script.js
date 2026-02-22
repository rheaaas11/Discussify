// PRESET PROMPTS
const easy = [
    "Are school uniforms important?",
    "Should homework be banned?",
    "Is online learning better?",
    "Should students wake up later?",
    "Is group work effective?",
    "Should phones be allowed in school?",
    "Is reading books important?",
    "Should exams be easier?",
    "Is school too stressful?",
    "Should PE be compulsory?"
];

const medium = [
    "Should social media be regulated?",
    "Is competition good for students?",
    "Should exams be removed?",
    "Is technology making us less social?",
    "Should school hours be shorter?",
    "Is streaming better than TV?",
    "Should students have part-time jobs?",
    "Is fast food a serious problem?",
    "Should influencers be role models?",
    "Is peer pressure always bad?"
];

const hard = [
    "Is freedom of speech unlimited?",
    "Should AI replace teachers?",
    "Is democracy the best system?",
    "Should wealth be redistributed?",
    "Is censorship ever justified?",
    "Should governments control media?",
    "Is globalization harmful?",
    "Should voting be compulsory?",
    "Is privacy more important than security?",
    "Should education be fully free?"
];

// AI PARTS
const topics = [
    "school rules",
    "technology",
    "social media",
    "education",
    "environment",
    "AI",
    "privacy",
    "government",
    "health",
    "youth culture"
];

const questionStarters = [
    "Should",
    "Is",
    "Do you think",
    "Is it right that",
    "Should we allow"
];

// TRACK USED
let usedPrompts = {
    easy: [],
    medium: [],
    hard: []
};

let currentPrompt = "";
let currentDifficulty = "";
let timer = null;
let timeLeft = 300;
let selectedTime = 300;

// NAV
function showHome() {
    switchPage("homePage");
}

function showDiscussion() {
    switchPage("discussionPage");
}

function showLog() {
    switchPage("logPage");
    displayLog();
}

function switchPage(pageId) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");
}

// GENERATE AI PROMPT
function generateAIPrompt() {
    const starter = questionStarters[Math.floor(Math.random() * questionStarters.length)];
    const topic = topics[Math.floor(Math.random() * topics.length)];

    return `${starter} stricter rules be applied to ${topic}?`;
}

// PREPARE DISCUSSION
function startDiscussion() {
    // STOP any running timer
    if (timer) {
        clearInterval(timer);
        timer = null;
    }

    const diff = document.getElementById("difficulty").value;
    selectedTime = parseInt(document.getElementById("timeSelect").value);

    currentDifficulty = diff;

    let list;
    if (diff === "easy") list = easy;
    if (diff === "medium") list = medium;
    if (diff === "hard") list = hard;

    // 30% chance AI prompt
    let useAI = Math.random() < 0.3;

    if (useAI) {
        currentPrompt = generateAIPrompt();
    } else {
        if (usedPrompts[diff].length === list.length) {
            usedPrompts[diff] = [];
        }

        let available = list.filter(p => !usedPrompts[diff].includes(p));
        currentPrompt = available[Math.floor(Math.random() * available.length)];
        usedPrompts[diff].push(currentPrompt);
    }

    // RESET UI
    document.getElementById("prompt").innerText = "Click Start to reveal prompt";
    document.getElementById("notes").value = "";

    resetTimer();
    updateTimerDisplay();

    // RESET BUTTONS
    document.getElementById("controls").innerHTML = `
        <button onclick="startTimerNow()">Start Timer</button>
        <button onclick="startDiscussion()">Skip Question</button>
    `;

    showDiscussion();
}

// START TIMER
function startTimerNow() {
    document.getElementById("prompt").innerText = currentPrompt;

    // STOP old timer just in case
    if (timer) clearInterval(timer);

    document.getElementById("controls").innerHTML = `
        <button onclick="endEarly()">End Early</button>
        <button onclick="saveAndNext()">Save & Next</button>
    `;

    timer = setInterval(() => {
        if (timeLeft <= 0) {
            clearInterval(timer);
            timer = null;
            showTimeUp();
            return;
        }

        timeLeft--;
        updateTimerDisplay();

    }, 1000);
}

// END EARLY
function endEarly() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }

    document.getElementById("controls").innerHTML = `
        <button onclick="saveAndNext()">Save & Next</button>
    `;
}

// TIME UP
function showTimeUp() {
    document.getElementById("prompt").innerText = "⏰ Time's up!";

    document.getElementById("controls").innerHTML = `
        <button onclick="extendTime()">+1 Minute</button>
        <button onclick="saveAndNext()">Next Question</button>
    `;
}

// EXTEND
function extendTime() {
    timeLeft += 60;
    updateTimerDisplay();

    startTimerNow();
}

// TIMER
function resetTimer() {
    timeLeft = selectedTime;
}

function updateTimerDisplay() {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    document.getElementById("timer").innerText =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// SAVE
function saveAndNext() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }

    const notes = document.getElementById("notes").value;

    if (!notes) {
        alert("Please enter notes!");
        return;
    }

    let log = JSON.parse(localStorage.getItem("log")) || [];

    log.push({
        prompt: currentPrompt,
        notes: notes,
        difficulty: currentDifficulty,
        time: selectedTime / 60 + " mins"
    });

    localStorage.setItem("log", JSON.stringify(log));

    // IMPORTANT: go back to start state
    startDiscussion();
}

// LOG
function displayLog() {
    const container = document.getElementById("logContainer");
    container.innerHTML = "";

    let log = JSON.parse(localStorage.getItem("log")) || [];

    log.forEach(item => {
        let div = document.createElement("div");
        div.className = "log-item";

        div.innerHTML = `
            <strong>${item.prompt}</strong><br>
            <em>${item.difficulty} | ${item.time}</em><br><br>
            ${item.notes}
        `;

        container.appendChild(div);
    });
}