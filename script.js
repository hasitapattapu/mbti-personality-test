document.addEventListener('DOMContentLoaded', () => {
  // === Chatbot Logic ===
  const chatbot = document.getElementById('chatbot');
  const chatbotIcon = document.getElementById('chatbotIcon');
  const closeChatbotBtn = document.getElementById('closeChatbot');
  const sendBtn = document.getElementById('sendBtn');
  const userInput = document.getElementById('userInput');
  const chatbotBody = document.getElementById('chatbotBody');
  

  // Show chatbot when icon is clicked
  chatbotIcon.addEventListener('click', () => {
    chatbot.classList.remove('hidden');
  });

  // Close chatbot when '×' is clicked
  closeChatbotBtn.addEventListener('click', () => {
    chatbot.classList.add('hidden');
  });

  // Send user message and get response
  sendBtn.addEventListener('click', async () => {
    const message = userInput.value.trim();
    if (!message) return;

    appendMessage("user", message);
    userInput.value = "";

    appendMessage("bot", "Mello is typing...");

    try {
      const res = await fetch('http://localhost:5000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });

      const data = await res.json();
      const botReply = data.reply || "Sorry, I didn't understand that.";
      
      // Replace last "typing..." message with actual response
      chatbotBody.lastElementChild.textContent = botReply;
    } catch (err) {
      chatbotBody.lastElementChild.textContent = "Mello encountered an error. Please try again.";
    }
  });

    // Send message on Enter key press
  userInput.addEventListener('keydown', async (event) => {
    if (event.key === 'Enter') {
      event.preventDefault(); // Prevents newline in input (if <textarea>)
      sendBtn.click();        // Simulate Send button click
    }
  });


  // Append message to chat body
  function appendMessage(sender, text) {
    const p = document.createElement('p');
    p.className = sender;
    p.textContent = text;
    chatbotBody.appendChild(p);
    chatbotBody.scrollTop = chatbotBody.scrollHeight;
  }

  // === Instruction Modal Logic ===
  const startTestBtn = document.getElementById('startTestBtn');
  const instructionModal = document.getElementById('instructionModal');
  const closeModalBtn = document.getElementById('closeModal');
  const gotItBtn = document.getElementById('modalGotIt');

  startTestBtn.addEventListener('click', () => {
    instructionModal.style.display = 'block';
  });

  closeModalBtn.addEventListener('click', () => {
    instructionModal.style.display = 'none';
  });

  gotItBtn.addEventListener('click', () => {
    instructionModal.style.display = 'none';
    setTimeout(() => {
      window.location.href = './mbti/mbti.html';
    }, 500);
  });

  window.addEventListener('click', (event) => {
    if (event.target === instructionModal) {
      instructionModal.style.display = 'none';
    }
  });
});
