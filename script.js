const weightInput = document.getElementById("weight");
const heightInput = document.getElementById("height");
const weightLabel = document.getElementById("weightLabel");
const heightLabel = document.getElementById("heightLabel");
const resultBox = document.getElementById("resultBox");
const bmiNumber = document.getElementById("bmiNumber");
const bmiCategory = document.getElementById("bmiCategory");
const gaugeMarker = document.getElementById("gaugeMarker");
const tip = document.getElementById("tip");
const card = document.querySelector(".card");
const unitMetric = document.getElementById("unitMetric");
const unitImperial = document.getElementById("unitImperial");
const workoutResult = document.getElementById("workoutResult");
const chatLog = document.getElementById("chatLog");

let isMetric = true;
let currentCategory = "";

// ---- Tabs ----
document.querySelectorAll(".tab-btn").forEach(tabBtn => {
  tabBtn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    tabBtn.classList.add("active");
    document.getElementById("tab-" + tabBtn.dataset.tab).classList.add("active");
  });
});

// ---- Units ----
unitMetric.addEventListener("click", () => {
  if (isMetric) return;
  isMetric = true;
  unitMetric.classList.add("active");
  unitImperial.classList.remove("active");
  weightLabel.textContent = "Weight (kg)";
  heightLabel.textContent = "Height (cm)";
  weightInput.placeholder = "e.g. 70";
  heightInput.placeholder = "e.g. 170";
  weightInput.value = "";
  heightInput.value = "";
});

unitImperial.addEventListener("click", () => {
  if (!isMetric) return;
  isMetric = false;
  unitImperial.classList.add("active");
  unitMetric.classList.remove("active");
  weightLabel.textContent = "Weight (lb)";
  heightLabel.textContent = "Height (in)";
  weightInput.placeholder = "e.g. 154";
  heightInput.placeholder = "e.g. 67";
  weightInput.value = "";
  heightInput.value = "";
});

function animateNumber(target) {
  let current = 0;
  const duration = 600;
  const startTime = performance.now();
  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    current = target * progress;
    bmiNumber.textContent = current.toFixed(1);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

document.getElementById("calculateBtn").addEventListener("click", () => {
  let weight = parseFloat(weightInput.value);
  let heightVal = parseFloat(heightInput.value);

  if (!weight || !heightVal || weight <= 0 || heightVal <= 0) {
    card.classList.add("shake");
    setTimeout(() => card.classList.remove("shake"), 400);
    return;
  }

  let heightM;
  if (isMetric) {
    heightM = heightVal / 100;
  } else {
    weight = weight * 0.453592;
    heightM = (heightVal * 2.54) / 100;
  }

  const bmi = weight / (heightM * heightM);
  let category, color, tipText, markerPercent;

  if (bmi < 18.5) {
    category = "Underweight"; color = "#3498db";
    tipText = "Consider consulting a nutritionist about healthy weight gain strategies.";
    markerPercent = (bmi / 18.5) * 25;
  } else if (bmi < 25) {
    category = "Normal weight"; color = "#2ecc71";
    tipText = "Great! Maintain your current balanced diet and activity level.";
    markerPercent = 25 + ((bmi - 18.5) / (25 - 18.5)) * 25;
  } else if (bmi < 30) {
    category = "Overweight"; color = "#f1c40f";
    tipText = "Small changes in diet and regular exercise can help you reach a healthier range.";
    markerPercent = 50 + ((bmi - 25) / (30 - 25)) * 25;
  } else {
    category = "Obese"; color = "#e74c3c";
    tipText = "Consider speaking with a healthcare provider about a personalized health plan.";
    markerPercent = Math.min(75 + ((bmi - 30) / 10) * 25, 100);
  }

  currentCategory = category;
  animateNumber(bmi);
  bmiCategory.textContent = category;
  bmiCategory.style.color = color;
  tip.textContent = tipText;
  gaugeMarker.style.left = `calc(${Math.min(markerPercent, 100)}% - 2px)`;

  resultBox.classList.remove("hidden");
  requestAnimationFrame(() => resultBox.classList.add("show"));
});

document.getElementById("resetBtn").addEventListener("click", () => {
  weightInput.value = "";
  heightInput.value = "";
  resultBox.classList.remove("show");
  setTimeout(() => resultBox.classList.add("hidden"), 300);
});

// ---- Workout Generator ----
document.querySelectorAll(".goal-btn").forEach(goalBtn => {
  goalBtn.addEventListener("click", () => {
    document.querySelectorAll(".goal-btn").forEach(b => b.classList.remove("active"));
    goalBtn.classList.add("active");
    const goal = goalBtn.dataset.goal;
    workoutResult.innerHTML = buildWorkout(currentCategory, goal);
  });
});

function buildWorkout(category, goal) {
  const plans = {
    lose: [
      "30–40 min brisk walking or cycling, 5x/week",
      "2x/week full-body strength training (bodyweight squats, push-ups, rows)",
      "10 min stretching after each session"
    ],
    maintain: [
      "3x/week mixed cardio (jogging, swimming, or cycling, 25–30 min)",
      "2x/week strength training, moderate intensity",
      "1 rest or active-recovery day (light walk, yoga)"
    ],
    build: [
      "4x/week resistance training (progressive overload, compound lifts)",
      "Light cardio 2x/week for recovery (15–20 min)",
      "Prioritize protein intake and adequate rest between sessions"
    ]
  };

  const notes = {
    Underweight: "Since you're in the underweight range, focus more on strength building and adequate calorie intake alongside this routine.",
    "Normal weight": "You're in a healthy range — this routine is about maintaining fitness and consistency.",
    Overweight: "Start gradually and increase intensity over a few weeks to avoid injury.",
    Obese: "Start with low-impact activity (walking, swimming) and consider guidance from a healthcare provider before starting intense training."
  };

  const list = plans[goal].map(item => `<li>${item}</li>`).join("");
  const note = category ? notes[category] : "Tip: calculate your BMI in the Calculator tab for a more tailored note.";
  return `<ul>${list}</ul><p style="margin-top:8px; font-size:12px; color:#777;">${note}</p>`;
}

// ---- Health Assistant ----
const responses = {
  whatIsBmi: "BMI (Body Mass Index) is a simple screening measure using weight and height to estimate whether your weight is in a healthy range. It doesn't account for muscle mass, bone density, or body composition directly.",
  healthyBmi: () => {
    if (!currentCategory) return "Calculate your BMI first, and I can tell you which category you're in!";
    return `Your last calculated BMI falls into the "${currentCategory}" range. This is a general screening indicator, not a diagnosis — factors like muscle mass and body composition aren't reflected in BMI alone.`;
  },
  eatWell: "General guidance: aim for balanced meals with vegetables, lean protein, whole grains, and healthy fats. Individual nutrition needs vary — a dietitian can tailor advice to you.",
  seeDoctor: "Consider seeing a doctor if you notice unexplained weight changes, persistent fatigue, or if you're planning major diet/exercise changes and have existing health conditions.",
  findDoctor: "I can't provide specific doctor names or contact details here, but you can search local clinics or hospitals near you through your maps app or a trusted health directory."
};

document.querySelectorAll(".q-btn").forEach(qBtn => {
  qBtn.addEventListener("click", () => {
    const key = qBtn.dataset.q;
    const questionText = qBtn.textContent;

    const qBubble = document.createElement("div");
    qBubble.className = "chat-bubble question";
    qBubble.textContent = questionText;
    chatLog.appendChild(qBubble);

    const answer = typeof responses[key] === "function" ? responses[key]() : responses[key];
    const aBubble = document.createElement("div");
    aBubble.className = "chat-bubble";
    aBubble.textContent = answer;
    chatLog.appendChild(aBubble);

    chatLog.scrollTop = chatLog.scrollHeight;
  });
});