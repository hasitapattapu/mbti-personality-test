// en.js

let currentPage = 1;
const totalPages = 3;
const questionsPerPage = 12;

const typeMapping = {
  type1: [1, 10, 19, 28],
  type2: [2, 11, 20, 29],
  type3: [3, 12, 21, 30],
  type4: [4, 13, 22, 31],
  type5: [5, 14, 23, 32],
  type6: [6, 15, 24, 33],
  type7: [7, 16, 25, 34],
  type8: [8, 17, 26, 35],
  type9: [9, 18, 27, 36]
};

const enneagramTypes = {
  type1: { 
    title: "Type 1: The Reformer", 
    gist: "Type 1 personalities (the reformer) tend to have a sense of mission that leads to a desire to improve the world in various ways. They often strive to overcome adversity, particularly moral adversity, so their human spirit can shine through and make a difference. Type 1s are generally ethical and conscientious. They tend to have a strong sense of right and wrong. However, they can also be impatient and resentful. People with type 1 personalities may have been raised in an environment where they were made to feel that making mistakes was not allowed." 
  },

  type2: { 
    title: "Type 2: The Helper", 
    gist: "Type 2 personalities (the helper) tend to either be the most helpful people to others or they can be more highly invested in seeing themselves as helpful. Type 2s are generally sincere, warm‑hearted, and empathetic. They tend to be generous, self‑sacrificing, and friendly. However, they can also be people‑pleasing, flattering, and sentimental. Type 2 people may have been raised in an environment where helpfulness was emphasized." 
  },

  type3: { 
    title: "Type 3: The Achiever", 
    gist: "Type 3 personalities (the achiever) are typically fluent in human nature. People often look up to them due to their personal accomplishments and graciousness. Type 3s are charming, attractive, and self‑assured. They are generally competent, energetic, and ambitious but can also be status‑conscious and highly driven for advancement." 
  },

  type4: { 
    title: "Type 4: The Individualist", 
    gist: "Type 4 personalities (the individualist) are sensitive, reserved, and self‑aware. Type 4s typically maintain their sense of identity by seeing themselves as different than others. They are generally creative, personal, and emotionally honest. However, they can also be self‑conscious and moody. They may have been raised in an environment where they felt they could not be too happy or functional." 
  },

  type5: { 
    title: "Type 5: The Investigator", 
    gist: "Type 5 personalities (the investigator) are alert, curious, and insightful. They typically have the ability to focus on and develop complex ideas and skills. Type 5s generally have a strong desire to find out why things are the way they are. They are innovative, independent, and inventive. However, they can also be detached, preoccupied with their own thoughts, and intense. Type 5 people may have been raised with a focus on autonomy instead of personal comfort." 
  },

  type6: { 
    title: "Type 6: The Loyalist", 
    gist: "Type 6 personalities (the loyalist) are hardworking, trustworthy, and reliable. Type 6s are loyal to their beliefs and their friends. They are also typically loyal to systems and ideas. They can often see problems before they occur and encourage cooperation. However, they can also be anxious, evasive, and defensive. Type 6 people may have been raised in an environment where they questioned authority." 
  },

  type7: { 
    title: "Type 7: The Enthusiast", 
    gist: "Type 7 personalities (the enthusiast) are spontaneous, optimistic, and extroverted. Type 7s are often enthusiastic about almost anything that catches their attention. They tend to approach life with a sense of adventure and curiosity. However, they can also be undisciplined and scattered, and they can become overextended. They may have been raised in a way that taught them to depend on themselves for happiness." 
  },

  type8: { 
    title: "Type 8: The Challenger", 
    gist: "Type 8 personalities (the challenger) tend to be assertive, strong, and self‑confident. Type 8s enjoy taking on challenges themselves and encouraging others to do the same. They are generally charismatic and persuasive. However, they can also be domineering and egocentric. Type 8 people may have been raised in a way that made them feel they could never be vulnerable." 
  },

  type9: { 
    title: "Type 9: The Peacemaker", 
    gist: "Type 9 personalities (the peacemaker) are stable, accepting, and trusting. They are creative, supportive, and optimistic. Type 9s typically yearn for spiritual connection and harmony with others. They seek peace and avoid conflict. However, they can become complacent and minimize problems. They may have faced conflict and found it difficult to cope with it when they were younger." 
  }
};


document.addEventListener("DOMContentLoaded", () => {
  const isResultPage = window.location.pathname.includes("en_result.html");
  if (!isResultPage) {
    showPage(currentPage);
    setupButtons();
  } else {
    displayResult();
  }
});

function showPage(pageNum) {
  for (let i = 1; i <= totalPages; i++) {
    const page = document.getElementById(`page${i}`);
    if (page) page.style.display = i === pageNum ? "block" : "none";
  }
  document.getElementById("prevPageBtn").style.display = pageNum === 1 ? "none" : "inline-block";
  document.getElementById("nextPageBtn").style.display = pageNum === totalPages ? "none" : "inline-block";
  document.getElementById("submitBtn").style.display = pageNum === totalPages ? "inline-block" : "none";
}

function setupButtons() {
  document.getElementById("nextPageBtn").addEventListener("click", () => {
    if (validatePage(currentPage)) {
      currentPage++;
      showPage(currentPage);
    }
  });
  document.getElementById("prevPageBtn").addEventListener("click", () => {
    currentPage--;
    showPage(currentPage);
  });
  document.getElementById("submitBtn").addEventListener("click", () => {
    if (validatePage(currentPage)) {
      const resultType = calculateEnneagramType();
      localStorage.setItem("enneagramResult", resultType);
      localStorage.setItem("enneagramTitle", enneagramTypes[resultType].title);
      localStorage.setItem("enneagramGist", enneagramTypes[resultType].gist);
      window.location.href = "en_result.html";
    }
  });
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

function calculateEnneagramType() {
  const scores = {};
  Object.keys(typeMapping).forEach(type => scores[type] = 0);
  for (let type in typeMapping) {
    typeMapping[type].forEach(q => {
      const selected = [...document.getElementsByName(`q${q}`)].find(opt => opt.checked);
      if (selected) scores[type] += parseInt(selected.value);
    });
  }
  return Object.entries(scores).reduce((a, b) => b[1] > a[1] ? b : a)[0];
}

function displayResult() {
  const type = localStorage.getItem("enneagramResult");
  const title = localStorage.getItem("enneagramTitle");
  const gist = localStorage.getItem("enneagramGist");
  if (type && title && gist) {
    document.getElementById("enResultTitle").innerText = title;
    document.getElementById("enResultGist").innerText = gist;
    document.querySelectorAll(".type-dot").forEach(dot => {
      dot.classList.toggle("highlighted", dot.id === type);
    });
    document.getElementById("knowMoreBtn").addEventListener("click", () => {
      window.location.href = "../en_description/en_homepage.html";
    });
  }
}
