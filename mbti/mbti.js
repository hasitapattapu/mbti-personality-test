// mbti.js 
// ===========================
// PAGE NAVIGATION & VALIDATION
// ===========================

let currentPage = 1;
const totalPages = 5;

document.addEventListener("DOMContentLoaded", () => {
  const isResultPage = window.location.pathname.includes("result.html");

  if (!isResultPage) {
    showPage(currentPage);
    setupPaginationButtons();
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

function setupPaginationButtons() {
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
  if (!validatePage(currentPage)) return;

  // Collect responses
  const responses = [];
  for (let i = 1; i <= 60; i++) {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);
    if (!selected) {
      alert("Please answer all questions before submitting.");
      return;
    }
    responses.push(parseInt(selected.value));
  }

  // Try backend silently
  fetch("http://localhost:5000/predict_mbti", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ responses })
  })
  .then(res => res.json())
  .then(data => {
    if (data && data.mbti_type) {
      // Save backend result + tips
      localStorage.setItem("mbtiResult", data.mbti_type);
      localStorage.setItem("growthTips", JSON.stringify(data.tips));
      window.location.href = "result/result.html";
    } else {
      // Backend responded incorrectly → fallback
      calculateMBTI();
    }
  })
  .catch(() => {
    // Backend offline → silent fallback
    calculateMBTI();
  });
});


}

function validatePage(pageNum) {
  const start = (pageNum - 1) * 12 + 1;
  const end = pageNum * 12;

  for (let i = start; i <= end; i++) {
    const selected = document.querySelector(`input[name="q${i}"]:checked`);
    if (!selected) {
      alert(`Please answer question ${i} before proceeding.`);
      return false;
    }
  }
  return true;
}

// ===========================
// MBTI CALCULATION
// ===========================

function calculateMBTI() {
  const traits = {
    E: 0, I: 0,
    S: 0, N: 0,
    T: 0, F: 0,
    J: 0, P: 0
  };

  for (let i = 1; i <= 60; i++) {
    const value = parseInt(document.querySelector(`input[name="q${i}"]:checked`).value);
    const group = Math.floor((i - 1) / 15); // 0 to 3

    switch (group) {
      case 0:
        traits.E += value >= 4 ? 1 : 0;
        traits.I += value <= 2 ? 1 : 0;
        break;
      case 1:
        traits.S += value >= 4 ? 1 : 0;
        traits.N += value <= 2 ? 1 : 0;
        break;
      case 2:
        traits.T += value >= 4 ? 1 : 0;
        traits.F += value <= 2 ? 1 : 0;
        break;
      case 3:
        traits.J += value >= 4 ? 1 : 0;
        traits.P += value <= 2 ? 1 : 0;
        break;
    }
  }

  const combinations = ["E", "I"].flatMap(m =>
    ["S", "N"].flatMap(e =>
      ["T", "F"].flatMap(n =>
        ["J", "P"].map(t => m + e + n + t)
      )
    )
  );

  const scores = combinations.map(type => {
    let score = 0;
    if (traits[type[0]]) score += traits[type[0]];
    if (traits[type[1]]) score += traits[type[1]];
    if (traits[type[2]]) score += traits[type[2]];
    if (traits[type[3]]) score += traits[type[3]];
    return { type, score };
  });

  scores.sort((a, b) => b.score - a.score);
  const bestType = scores[0].type;

  localStorage.setItem("mbtiResult", bestType);
  localStorage.setItem("traitScores", JSON.stringify(traits));
  window.location.href = "result/result.html";
}


// ===========================
// RESULT DISPLAY LOGIC
// ===========================

function displayResult() {
  const mbtiType = localStorage.getItem("mbtiResult");
  const traits = JSON.parse(localStorage.getItem("traitScores"));
  if (!mbtiType || !traits) {
    alert("No MBTI data found. Please take the test first.");
    window.location.href = "../mbti.html";
    return;
  }

  function renderBar(trait, leftValue, rightValue, color, leftLabel, rightLabel) {
    const bar = document.getElementById(`${trait}Bar`);
    const label = document.getElementById(`${trait}Percent`);
    const total = leftValue + rightValue;

    if (total === 0) return;

    let leftPercent = Math.round((leftValue / total) * 100);
    let rightPercent = 100 - leftPercent;

    // Determine dominant side
    const leftDominant = leftValue >= rightValue;
    const dominantPercent = leftDominant ? leftPercent : rightPercent;

    // Reset bar before applying new width
    bar.style.width = `${dominantPercent}%`;
    bar.className = `trait-fill ${color}`;
    label.textContent = `${dominantPercent}%`;
    label.style.color = "white";
    label.style.fontWeight = "bold";

    // Align bar to correct side
    bar.style.justifyContent = leftDominant ? "flex-start" : "flex-end";
    bar.style.alignItems = "center";
    bar.style.textAlign = leftDominant ? "left" : "right";

    // Apply transform to flip direction visually when right side dominates
    bar.parentElement.style.flexDirection = leftDominant ? "row" : "row-reverse";
  }

  renderBar("mind", traits.E, traits.I, "purple", "EXTRAVERTED", "INTROVERTED");
  renderBar("energy", traits.S, traits.N, "yellow", "SENSING", "INTUITION");
  renderBar("nature", traits.T, traits.F, "green", "THINKING", "FEELING");
  renderBar("tactics", traits.J, traits.P, "pink", "JUDGING", "PERCEIVING");

  const data = mbtiProfiles[mbtiType];
  document.getElementById("roleTitle").textContent = data.title;
  const mbtiTypeElement = document.getElementById("mbtiType");
  mbtiTypeElement.textContent = mbtiType;
  mbtiTypeElement.classList.remove("purple", "yellow", "green", "pink");

  if (["INTJ", "INTP", "ENTP", "ENTJ"].includes(mbtiType)) {
    mbtiTypeElement.classList.add("purple");
    document.querySelector(".result-highlight-box").style.backgroundColor = "#f5f0ff";
  } else if (["ENFJ", "ENFP", "INFJ", "INFP"].includes(mbtiType)) {
    mbtiTypeElement.classList.add("yellow");
    document.querySelector(".result-highlight-box").style.backgroundColor = "#fff9e6";
  } else if (["ISFJ", "ISTJ", "ESFJ", "ESTJ"].includes(mbtiType)) {
    mbtiTypeElement.classList.add("green");
    document.querySelector(".result-highlight-box").style.backgroundColor = "#f3f8ec";
  } else if (["ESFP", "ISFP", "ESTP", "ISTP"].includes(mbtiType)) {
    mbtiTypeElement.classList.add("pink");
    document.querySelector(".result-highlight-box").style.backgroundColor = "#fff0f5";
  }

  document.getElementById("mbtiImage").src = `../images/${mbtiType.toLowerCase()}.webp`;
  document.getElementById("aboutHeading").textContent = `About ${mbtiType}`;
  document.getElementById("aboutText").textContent = data.about;

  const tipsList = document.getElementById("tipsList");
  data.tips.forEach(tip => {
    const li = document.createElement("li");
    li.textContent = tip;
    tipsList.appendChild(li);
  });

const aboutSection = document.getElementById("aboutSection");
  const charHeading = document.createElement("h3");
  charHeading.textContent = "Characteristics";
  aboutSection.appendChild(charHeading);

  const charList = document.createElement("ul");
  charList.classList.add("characteristics-list");
  data.characteristics.forEach((trait) => {
    const li = document.createElement("li");
    li.textContent = trait;
    charList.appendChild(li);
  });
  aboutSection.appendChild(charList);

  document.getElementById("showTipsBtn").addEventListener("click", () => {
    tipsList.style.display = tipsList.style.display === "block" ? "none" : "block";
  });

 document.getElementById("knowMoreBtn").href = `../../personality_traits/mbti_description/${mbtiType.toLowerCase()}.html`;
}

// ===========================
// MBTI DATA (BASED ON USER FINALIZED CONTENT)
// ===========================

const mbtiProfiles = {
  ISTJ: {
    title: "The Inspector",
    about: "ISTJs are practical and detail-oriented individuals known for their reliability and dedication. They value tradition, responsibility, and order. They prefer structured environments where rules are followed, and tasks are completed efficiently. ISTJs are dependable and take commitments seriously. They are not impulsive, preferring to think things through and plan carefully. Their focus on facts and details makes them excellent at managing logistics and following procedures.",
    characteristics: [
      "Reliable and responsible",
      "Organized and methodical",
      "Loyal and dutiful",
      "Value traditions and rules",
      "Strong sense of integrity"
    ],
    tips: [
      "Embrace flexibility and change to adapt better to unexpected situations.",
      "Practice open communication, especially with emotionally expressive individuals.",
      "Learn to delegate tasks and trust others’ abilities.",
      "Take time to explore new experiences and creative pursuits.",
      "Reflect on emotions and practice empathy in relationships."
    ]
  },
  ISFJ: {
    title: "The Nurturer",
    about: "ISFJs are warm-hearted and responsible individuals who find fulfillment in helping others. They are highly observant of people’s needs and are driven by a strong sense of duty and loyalty. ISFJs often go out of their way to support loved ones and avoid conflict. They appreciate tradition and are cautious and deliberate in their actions. Their calm and kind demeanor makes them well-liked and trusted by many.",
    characteristics: [
      "Supportive and loyal",
      "Detail-oriented and dependable",
      "Empathetic and nurturing",
      "Value harmony and cooperation",
      "Prefer structured and predictable environments"
    ],
    tips: [
      "Speak up for your own needs and set healthy boundaries.",
      "Don’t overextend yourself by always putting others first.",
      "Learn to accept and adapt to criticism positively.",
      "Explore assertiveness and leadership roles.",
      "Recognize your own achievements and value your self-worth."
    ]
  },
  INFJ: {
    title: "The Advocate",
    about: "INFJs are insightful and compassionate individuals driven by deep values and a desire to help others. They have a unique ability to understand complex emotions and see the bigger picture. Quiet yet inspiring, INFJs often seek purpose and meaning in their actions. They are planners who trust their intuition and prefer deep, meaningful connections. Although introverted, they are passionate about their causes and strive to make the world a better place.",
    characteristics: [
      "Idealistic and visionary",
      "Empathic and insightful",
      "Highly intuitive and future-oriented",
      "Value authenticity and depth",
      "Strong sense of purpose and mission"
    ],
    tips: [
      "Balance your idealism with realistic expectations.",
      "Avoid burnout by setting boundaries and taking breaks.",
      "Don’t isolate yourself—share your thoughts and feelings.",
      "Practice self-care and avoid excessive self-sacrifice.",
      "Embrace imperfections in yourself and others."
    ]
  },
  INTJ: {
    title: "The Mastermind",
    about: "INTJs are strategic, analytical thinkers who thrive on long-term planning and intellectual pursuits. They are independent, confident, and enjoy solving complex problems. INTJs are often visionary leaders who are determined to turn ideas into reality. They prefer efficiency and competence, valuing knowledge and self-improvement. Though private, they are deeply committed to their goals and expect high standards from themselves and others.",
    characteristics: [
      "Strategic and goal-oriented",
      "Independent and self-assured",
      "Logical and analytical",
      "Future-focused and visionary",
      "Prefer efficiency and competence"
    ],
    tips: [
      "Be open to others’ perspectives and emotional responses.",
      "Develop patience when working with different personalities.",
      "Celebrate small wins, not just big goals.",
      "Work on expressing emotions and vulnerability.",
      "Value collaboration over control in group settings."
    ]
  },
  ISTP: {
    title: "The Virtuoso",
    about: "ISTPs are practical, independent problem-solvers who enjoy hands-on activities and learning by doing. They are curious and adaptable, often exploring how things work. ISTPs value freedom and flexibility and dislike rigid schedules. They can remain calm in stressful situations and are quick to analyze and respond to immediate problems. Although reserved, they are action-oriented and enjoy working with tools, technology, or their environment.",
    characteristics: [
      "Hands-on and analytical",
      "Independent and adaptable",
      "Action-oriented and efficient",
      "Prefer flexibility over structure",
      "Calm under pressure"
    ],
    tips: [
      "Focus on long-term goals, not just short-term challenges.",
      "Build emotional awareness to improve relationships.",
      "Practice patience and consistent communication.",
      "Seek feedback and value emotional intelligence.",
      "Explore creative outlets and hobbies regularly."
    ]
  },
  ISFP: {
    title: "The Composer",
    about: "ISFPs are gentle, artistic souls who value personal freedom and authenticity. They prefer to live in the moment and enjoy expressing themselves through art, music, or nature. ISFPs are kind-hearted and often sensitive to others’ feelings. They dislike conflict and tend to avoid confrontation. Though reserved, they have a strong inner core of values that guides their decisions. They thrive in peaceful, flexible environments.",
    characteristics: [
      "Gentle and caring",
      "Artistic and expressive",
      "Independent and spontaneous",
      "Value inner harmony",
      "Avoid conflict and confrontation"
    ],
    tips: [
      "Learn to handle conflicts constructively rather than avoid them.",
      "Set clear goals and structure to achieve your creative visions.",
      "Be assertive when expressing needs and opinions.",
      "Don’t fear criticism—use it to grow.",
      "Balance freedom with responsibility in commitments."
    ]
  },
  INFP: {
    title: "The Mediator",
    about: "INFPs are idealistic and imaginative individuals who are deeply connected to their values. They strive for authenticity and seek meaning in their lives. INFPs are compassionate and empathetic, often drawn to helping causes they believe in. While introverted, they have rich inner worlds and are driven by creativity and emotion. They prefer deep, meaningful conversations and are energized by spending time in reflection or creative expression.",
    characteristics: [
      "Idealistic and value-driven",
      "Compassionate and empathetic",
      "Imaginative and creative",
      "Independent and introspective",
      "Value authenticity and harmony"
    ],
    tips: [
      "Take action instead of overthinking possibilities.",
      "Communicate clearly instead of expecting others to intuit your feelings.",
      "Stay grounded and organized when pursuing big dreams.",
      "Seek constructive feedback and apply it without losing motivation.",
      "Balance emotional depth with practical responsibilities."
    ]
  },
  INTP: {
    title: "The Thinker",
    about: "INTPs are logical, curious individuals who love exploring abstract concepts and theories. They thrive in intellectual environments and enjoy solving complex problems. INTPs value independence, autonomy, and original thinking. They are often introspective and prefer spending time in thought or study. While they may struggle with structure, they excel at innovation and analysis. Their creative approach to problem-solving makes them valuable in technical or academic fields.",
    characteristics: [
      "Analytical and independent thinkers",
      "Curious and innovative",
      "Prefer logic over emotions",
      "Value autonomy and originality",
      "Enjoy exploring abstract concepts"
    ],
    tips: [
      "Don’t neglect emotional needs—develop emotional intelligence.",
      "Work on finishing projects you start.",
      "Be open to structure when needed for success.",
      "Practice patience in social settings.",
      "Accept that not every problem has a perfect solution."
    ]
  },
  ESTP: {
    title: "The Dynamo",
    about: "ESTPs are energetic and action-oriented individuals who thrive on excitement and variety. They enjoy being in the moment, taking risks, and seizing opportunities. ESTPs are practical and resourceful, often using their quick thinking to solve problems efficiently. They are social and confident, drawing energy from interactions and challenges. ESTPs prefer doing over planning and are often found in fast-paced environments where they can take initiative.",
    characteristics: [
      "Energetic and enthusiastic",
      "Pragmatic and resourceful",
      "Confident and outgoing",
      "Action-oriented and spontaneous",
      "Enjoy hands-on problem solving"
    ],
    tips: [
      "Think before acting to avoid impulsive decisions.",
      "Value long-term planning and reflection.",
      "Practice empathy and emotional expression.",
      "Recognize the impact of your actions on others.",
      "Balance excitement with responsibility."
    ]
  },
  ESFP: {
    title: "The Entertainer",
    about: "ESFPs are outgoing and fun-loving individuals who live in the present and love to experience life fully. They are expressive, spontaneous, and enjoy entertaining and being around others. ESFPs are observant and sensitive to their surroundings, often with a strong aesthetic sense. They dislike routine and rigid structures, preferring flexibility and freedom. ESFPs bring energy and positivity into any environment.",
    characteristics: [
      "Spontaneous and playful",
      "Sociable and expressive",
      "Sensitive to aesthetics and beauty",
      "Empathetic and kind-hearted",
      "Live in the moment"
    ],
    tips: [
      "Create healthy routines for long-term growth.",
      "Avoid overindulging in short-term pleasures.",
      "Develop financial planning and time management skills.",
      "Be mindful of commitments and responsibilities.",
      "Seek feedback and constructive criticism positively."
    ]
  },
  ENFP: {
    title: "The Campaigner",
    about: "ENFPs are enthusiastic, creative, and sociable individuals who love exploring ideas and connecting with others. They are driven by curiosity, optimism, and a desire for meaningful relationships. ENFPs are expressive and spontaneous, often thriving in dynamic environments. They value individuality and enjoy inspiring others with their passion and energy. Though idealistic, they are adaptable and open to new experiences.",
    characteristics: [
      "Creative and expressive",
      "Warm and enthusiastic",
      "Curious and adventurous",
      "Value deep relationships",
      "Open-minded and optimistic"
    ],
    tips: [
      "Focus on completing tasks before starting new ones.",
      "Create systems to stay organized and focused.",
      "Balance spontaneity with long-term planning.",
      "Work on handling criticism constructively.",
      "Avoid burnout by managing energy and setting limits."
    ]
  },
  ENTP: {
    title: "The Visionary",
    about: "ENTPs are energetic, clever, and enthusiastic individuals who love to debate ideas and explore possibilities. They are known for their quick wit and innovative thinking. ENTPs enjoy challenges and are skilled at seeing multiple perspectives. They are spontaneous and adaptable, often juggling many interests. While they dislike routine, they thrive in dynamic, intellectually stimulating environments.",
    characteristics: [
      "Witty and energetic",
      "Innovative and curious",
      "Enjoy challenges and debate",
      "Prefer flexibility and autonomy",
      "Explore multiple ideas at once"
    ],
    tips: [
      "Work on finishing projects before jumping to the next idea.",
      "Be patient with those who need more structure or clarity.",
      "Stay grounded when brainstorming solutions.",
      "Listen actively rather than just reacting.",
      "Practice follow-through and consistency."
    ]
  },
  ESTJ: {
    title: "The Supervisor",
    about: "ESTJs are practical and organized individuals who value tradition, efficiency, and responsibility. They are natural leaders who enjoy managing people and processes. ESTJs are decisive and focused, preferring order and structure. They are loyal, dependable, and often set high standards for themselves and others. They appreciate honesty, hard work, and results, thriving in structured, goal-driven environments.",
    characteristics: [
      "Organized and task-focused",
      "Strong-willed and decisive",
      "Value order and rules",
      "Natural leaders and planners",
      "Loyal and dependable"
    ],
    tips: [
      "Be flexible and open to alternative viewpoints.",
      "Value emotions as well as logic in decision-making.",
      "Practice active listening and empathy.",
      "Don’t micromanage—trust your team.",
      "Celebrate the process, not just the outcome."
    ]
  },
  ESFJ: {
    title: "The Provider",
    about: "ESFJs are warm, caring individuals who thrive on helping others and maintaining harmony. They are highly attuned to others’ feelings and needs and often take on caretaker roles. ESFJs value tradition, loyalty, and community. They are organized, dependable, and work hard to create supportive environments. They excel in social situations and are motivated by appreciation and connection.",
    characteristics: [
      "Friendly and compassionate",
      "Organized and dependable",
      "Community-oriented and loyal",
      "Value tradition and cooperation",
      "Sensitive to others’ emotions"
    ],
    tips: [
      "Set boundaries to avoid emotional exhaustion.",
      "Practice self-reflection and prioritize your own needs.",
      "Be open to constructive criticism.",
      "Explore new experiences independently.",
      "Avoid overcommitting to others’ expectations."
    ]
  },
  ENFJ: {
    title: "The Protagonist",
    about: "ENFJs are charismatic and inspiring individuals who are driven by a desire to help others grow. They are natural leaders, known for their emotional intelligence, empathy, and passion. ENFJs are organized and future-oriented, often guiding others toward shared goals. They thrive in supportive and collaborative environments and are skilled at motivating and uniting people around common values.",
    characteristics: [
      "Charismatic and empathetic",
      "Organized and supportive",
      "Inspiring and persuasive",
      "Value harmony and cooperation",
      "Strong leadership abilities"
    ],
    tips: [
      "Don’t neglect your own well-being while helping others.",
      "Embrace vulnerability and express your own needs.",
      "Avoid people-pleasing and stay true to your values.",
      "Balance idealism with practicality.",
      "Delegate tasks and avoid burnout."
    ]
  },
  ENTJ: {
    title: "The Commander",
    about: "ENTJs are assertive and strategic leaders who are goal-oriented and driven to achieve. They are confident, organized, and excel at making decisions and solving problems. ENTJs value efficiency and competence and often take charge in leadership roles. They are logical, focused, and motivated by success and results. While sometimes seen as intense, they are often admired for their vision and determination.",
    characteristics: [
      "Decisive and strategic",
      "Confident and ambitious",
      "Natural leaders and planners",
      "Value competence and logic",
      "Motivated by goals and achievement"
    ],
    tips: [
      "Practice emotional awareness and active listening.",
      "Appreciate others’ contributions and perspectives.",
      "Be patient with different communication styles.",
      "Avoid perfectionism and embrace flexibility.",
      "Take time to recharge and connect emotionally."
    ]
  }
};
