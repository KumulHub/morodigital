
/* =====================================================
   MORO DIGITAL — WEBSITE JAVASCRIPT
   AI Assistant connected securely to Cloudflare Worker
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  // CLOUDFLARE AI BACKEND
  const API_URL =
    "https://morodigital-api.laiamsakiasmoro.workers.dev/chat";

  // WEBSITE NAVIGATION
  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      navigation.classList.toggle("active");
    });
  }

  if (navigation) {
    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navigation.classList.remove("active");
      });
    });
  }

  // CURRENT YEAR
  const currentYear = document.getElementById("currentYear");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  // AI ASSISTANT ELEMENTS
  const agentLauncher = document.getElementById("agentLauncher");
  const agentPanel = document.getElementById("agentPanel");
  const agentClose = document.getElementById("agentClose");
  const agentForm = document.getElementById("agentForm");
  const agentInput = document.getElementById("agentInput");
  const agentMessages = document.getElementById("agentMessages");

  // REMOVE OLD API KEY SETTINGS
  const oldSettings = document.getElementById("agentSettings");
  const oldSettingsPanel = document.getElementById("agentSettingsPanel");

  if (oldSettings) oldSettings.style.display = "none";
  if (oldSettingsPanel) oldSettingsPanel.style.display = "none";

  // OPEN ASSISTANT
  if (agentLauncher && agentPanel) {
    agentLauncher.addEventListener("click", () => {
      agentPanel.classList.add("active");
      agentPanel.style.display = "block";

      if (agentInput) agentInput.focus();

      if (agentMessages && agentMessages.children.length === 0) {
        addMessage(
          "Hello! Welcome to Moro Digital. I am your AI assistant. How can I help you today?",
          "assistant"
        );
      }
    });
  }

  // CLOSE ASSISTANT
  if (agentClose && agentPanel) {
    agentClose.addEventListener("click", () => {
      agentPanel.classList.remove("active");
      agentPanel.style.display = "";
    });
  }

  // CONVERSATION HISTORY
  const conversation = [];

  function addMessage(message, role) {
    if (!agentMessages) return;

    const messageElement = document.createElement("div");
    messageElement.className = `message ${role}`;

    const textElement = document.createElement("div");
    textElement.textContent = message;

    messageElement.appendChild(textElement);
    agentMessages.appendChild(messageElement);

    agentMessages.scrollTop = agentMessages.scrollHeight;

    return messageElement;
  }

  // SEND MESSAGE TO CLOUDFLARE
  async function sendMessage(message) {

    conversation.push({
      role: "user",
      content: message
    });

    const loadingMessage = addMessage(
      "Thinking...",
      "assistant"
    );

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: conversation.slice(-12)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || `Server error: ${response.status}`
        );
      }

      if (!data.reply) {
        throw new Error("The AI server returned no reply.");
      }

      conversation.push({
        role: "assistant",
        content: data.reply
      });

      if (loadingMessage) {
        loadingMessage.querySelector("div").textContent = data.reply;
      }

    } catch (error) {
      console.error("Moro Digital AI Error:", error);

      if (loadingMessage) {
        loadingMessage.querySelector("div").textContent =
          "Sorry, I could not connect to the AI service. Please try again shortly.";
      }
    }
  }

  // CHAT FORM SUBMISSION
  if (agentForm && agentInput) {
    agentForm.addEventListener("submit", async event => {
      event.preventDefault();

      const message = agentInput.value.trim();

      if (!message) return;

      addMessage(message, "user");

      agentInput.value = "";
      agentInput.disabled = true;

      const submitButton = agentForm.querySelector(
        'button[type="submit"]'
      );

      if (submitButton) submitButton.disabled = true;

      await sendMessage(message);

      agentInput.disabled = false;

      if (submitButton) submitButton.disabled = false;

      agentInput.focus();
    });
  }

  // CONTACT FORM
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();

      const formData = new FormData(contactForm);

      const name = formData.get("name") || "";
      const email = formData.get("email") || "";
      const subject = formData.get("subject") || "Website enquiry";
      const message = formData.get("message") || "";

      const emailBody =
        `Name: ${name}\nEmail: ${email}\n\n${message}`;

      const mailto =
        `mailto:laiamsakiasmoro@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;

      if (formStatus) {
        formStatus.textContent =
          "Opening your email application...";
      }

      window.location.href = mailto;
    });
  }

});
