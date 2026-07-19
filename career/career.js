// career.js

const competencies = { 
  networking: "Networking",
  helping: "Helping",
  noticing: "Noticing",
  planning: "Planning and Organizing",
  checking: "Checking",
  leading: "Leading",
  verbal_communication: "Communicating Verbally",
  self_management: "Self-management and Self-development",
  creating: "Creating",
  initiative: "Taking the Initiative",
  persevering: "Persevering",
  written_communication: "Communicating in Writing",
  analyzing: "Analyzing",
  pressure: "Functioning Under Pressure",
  deciding: "Deciding",
  flexibility: "Reacting Flexibly"
};

const competencyMapping = {
  networking: [1, 65, 67, 86, 93, 96],
  helping: [2, 8, 10, 38, 50, 94],
  noticing: [22, 23, 41, 63, 87, 95],
  planning: [7, 12, 33, 37, 69, 70],
  checking: [5, 15, 16, 25, 59, 66],
  leading: [3, 20, 35, 53, 62, 73],
  verbal_communication: [13, 30, 54, 56, 74, 91],
  self_management: [9, 26, 29, 55, 78, 90],
  creating: [11, 39, 51, 71, 76, 79],
  initiative: [6, 44, 45, 46, 61, 89],
  persevering: [17, 27, 34, 57, 75, 77],
  written_communication: [36, 64, 74, 88, 92, 94],
  analyzing: [14, 18, 42, 48, 52, 68],
  pressure: [19, 28, 41, 43, 57, 60],
  deciding: [14, 18, 24, 60, 81, 92],
  flexibility: [19, 31, 84, 85, 90, 96]
};

let currentPage = 1;
const totalPages = 3;
const questionsPerPage = 32;

document.addEventListener("DOMContentLoaded", () => {
  showPage(currentPage);

  document.getElementById("nextBtn").addEventListener("click", () => {
    if (validatePage(currentPage)) {
      currentPage++;
      showPage(currentPage);
    }
  });

  document.getElementById("prevBtn").addEventListener("click", () => {
    currentPage--;
    showPage(currentPage);
  });

  document.getElementById("submitBtn").addEventListener("click", () => {
    if (validatePage(currentPage)) {
      const result = calculateScores();
      localStorage.setItem("careerResult", JSON.stringify(result));
      window.location.href = "career_result.html";
    }
  });
});

function showPage(pageNum) {
  for (let i = 1; i <= totalPages; i++) {
    const page = document.getElementById(`page${i}`);
    if (page) page.style.display = i === pageNum ? "block" : "none";
  }

  document.getElementById("prevBtn").style.display = pageNum === 1 ? "none" : "inline-block";
  document.getElementById("nextBtn").style.display = pageNum === totalPages ? "none" : "inline-block";
  document.getElementById("submitBtn").style.display = pageNum === totalPages ? "inline-block" : "none";
}

function validatePage(pageNum) {
  const start = (pageNum - 1) * questionsPerPage + 1;
  const end = start + questionsPerPage - 1;

  for (let i = start; i <= end; i++) {
    const options = document.getElementsByName(`q${i}`);
    if (![...options].some(o => o.checked)) {
      alert(`Please answer question ${i}`);
      return false;
    }
  }
  return true;
}

function calculateScores() {
  const scores = {};

  Object.keys(competencyMapping).forEach(key => (scores[key] = 0));

  for (let key in competencyMapping) {
    competencyMapping[key].forEach(qNum => {
      const selected = [...document.getElementsByName(`q${qNum}`)].find(opt => opt.checked);
      if (selected) scores[key] += parseInt(selected.value);
    });
  }

  const sorted = Object.entries(scores)
    .map(([key, score]) => ({ name: competencies[key], score }))
    .sort((a, b) => b.score - a.score);

  return sorted;
}
