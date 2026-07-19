# 🧠 MBTI Personality Test

A web-based MBTI (Myers–Briggs Type Indicator) personality assessment platform built using HTML, CSS, JavaScript, and Flask. The application evaluates user responses collected through a **Likert-scale questionnaire** using a **rule-based scoring system** to determine personality type. It also provides personalized growth recommendations, personality trait visualization, an integrated chatbot powered by a locally running Llama 3 model via Ollama, and additional personality assessments.

---

# 📑 Table of Contents

- [Requirements](#-requirements)
- [Features](#-features)
- [Assessment Method](#-assessment-method)
- [Tech Stack](#-tech-stack)
- [Running the Project Locally](#-running-the-project-locally)
- [Future Enhancements](#-future-enhancements)
- [References](#-references)
- [Author](#-author)
- [License](#-license)

---

# 📋 Requirements

To run the complete application locally, ensure the following are installed:

- Python 3.x
- Flask
- Ollama
- Llama 3 Model (`ollama pull llama3`)
- VS Code Live Server (or any local web server)

---

# ✨ Features

- 📝 Interactive MBTI Personality Assessment using a Likert-scale questionnaire
- 🧠 Rule-Based MBTI Personality Type Evaluation
- 📊 Personality Trait Visualization
- 💡 Personalized Growth Recommendations
- 🤖 Integrated Chatbot powered by a locally running Llama 3 model via Ollama
- 🧩 Enneagram Personality Test
- 💼 Career Competency Assessment
- 📱 Responsive Multi-page User Interface

---

# ⚙️ Assessment Method

The application uses a structured **Likert-scale questionnaire** where users respond to personality-related statements.

Responses are processed using a **rule-based scoring system** that evaluates the four MBTI dimensions:

- Extraversion (E) / Introversion (I)
- Sensing (S) / Intuition (N)
- Thinking (T) / Feeling (F)
- Judging (J) / Perceiving (P)

Based on the accumulated scores, the application determines one of the sixteen MBTI personality types and provides personalized personality insights and self-development recommendations.

The integrated chatbot is independent of the assessment logic and communicates with a locally running **Llama 3** model through **Ollama** to provide additional guidance and answer user queries.

---

# 🛠️ Tech Stack

## Frontend

- HTML5
- CSS3
- JavaScript

## Backend

- Python
- Flask
- Flask-CORS

## Chatbot

- Ollama
- Llama 3

## Tools

- Git
- GitHub
- VS Code

---

# 🚀 Running the Project Locally

## 1. Clone the Repository

```bash
git clone https://github.com/hasitapattapu/mbti-personality-prediction.git
```

## 2. Install Dependencies

```bash
pip install -r requirements.txt
```

## 3. Install Ollama

Download and install Ollama:

https://ollama.com

Pull the Llama 3 model:

```bash
ollama pull llama3
```

Start Ollama:

```bash
ollama serve
```

---

## 4. Start the Flask Backend

```bash
python chatbot_server.py
```

The backend will start at:

```
http://127.0.0.1:5000
```

---

## 5. Launch the Frontend

Open **index.html** using **VS Code Live Server** (or any local web server).

The frontend communicates with the locally running Flask backend for personality assessment and chatbot functionality.

---

# 📈 Future Enhancements

- User Authentication
- Personality Assessment History
- Team Compatibility Analysis
- Progress Tracking Dashboard
- Mobile Application
- Multi-language Support
- Cloud Deployment
- User Profiles

---

# 📚 References

- Myers–Briggs Type Indicator (MBTI)
- Flask Documentation
- Ollama Documentation
- Llama 3 Documentation

---

# 👨‍💻 Author

Developed as an academic software project demonstrating the integration of web development, rule-based decision systems, personality assessment, and locally hosted conversational AI.

---

# 📄 License

This project is licensed under the **MIT License**.