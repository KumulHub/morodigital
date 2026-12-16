"use strict";

document.addEventListener("DOMContentLoaded", function () {

  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");
  const currentYear = document.getElementById("currentYear");
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  function closeMenu() {
    if (!menuToggle || !navigation) return;

    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", function () {
      const isOpen = navigation.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );
    });

    navigation.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (
        navigation.classList.contains("open") &&
        !navigation.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  // WEBSITE AI ASSISTANT

  const agentWidget = document.getElementById("agentWidget");
  const agentLauncher = document.getElementById("agentLauncher");
  const agentPanel = document.getElementById("agentPanel");
  const agentClose = document.getElementById("agentClose");
  const agentSettings = document.getElementById("agentSettings");
  const agentSettingsPanel = document.getElementById("agentSettingsPanel");
  const agentMessages = document.getElementById("agentMessages");
  const agentForm = document.getElementById("agentForm");
  const agentInput = document.getElementById("agentInput");
  const agentEndpoint = document.getElementById("agentEndpoint");
  const agentModel = document.getElementById("agentModel");
  const agentApiKey = document.getElementById("agentApiKey");

  if (agentWidget && agentLauncher && agentPanel) {

    const conversation = [
      {
        role: "system",
        content:
          "You are the Moro Digital website assistant for a Papua New Guinea technology company. " +
          "Help visitors understand IT support, networking, data management, cybersecurity, AI, " +
          "cloud infrastructure, and technology consultancy. Be concise, practical, and never " +
          "invent prices or availability. Recommend the website contact form or WhatsApp for " +
          "human follow-up."
      }
    ];

    const savedEndpoint = sessionStorage.getItem("moroAgentEndpoint");
    const savedModel = sessionStorage.getItem("moroAgentModel");
    const savedApiKey = sessionStorage.getItem("moroAgentApiKey");

    if (savedEndpoint) agentEndpoint.value = savedEndpoint;
    if (savedModel) agentModel.value = savedModel;
    if (savedApiKey) agentApiKey.value = savedApiKey;

    function appendMessage(role, text) {
      const message = document.createElement("div");
      message.className =
        "agent-message agent-message-" +
        (role === "assistant" ? "assistant" : "user");
      message.textContent = text;
      agentMessages.appendChild(message);
      agentMessages.scrollTop = agentMessages.scrollHeight;
    }

    function openAgent(prompt) {
      agentPanel.hidden = false;
      agentLauncher.setAttribute("aria-expanded", "true");
      if (prompt) {
        agentInput.value = prompt;
        agentInput.focus();
      }
    }

    function closeAgent() {
      agentPanel.hidden = true;
      agentLauncher.setAttribute("aria-expanded", "false");
      agentLauncher.focus();
    }

    agentLauncher.addEventListener("click", function () {
      if (agentPanel.hidden) openAgent();
      else closeAgent();
    });

    agentClose.addEventListener("click", closeAgent);

    agentSettings.addEventListener("click", function () {
      agentSettingsPanel.hidden = !agentSettingsPanel.hidden;
      if (!agentSettingsPanel.hidden) agentApiKey.focus();
    });

    agentSettingsPanel.addEventListener("submit", function (event) {
      event.preventDefault();
      sessionStorage.setItem("moroAgentEndpoint", agentEndpoint.value.trim());
      sessionStorage.setItem("moroAgentModel", agentModel.value.trim());
      sessionStorage.setItem("moroAgentApiKey", agentApiKey.value.trim());
      agentSettingsPanel.hidden = true;
      appendMessage("assistant", "AI settings saved for this browser tab.");
    });

    const agentEnquiry = document.getElementById("agentEnquiry");
    if (agentEnquiry) {
      agentEnquiry.addEventListener("click", function () {
        openAgent(
          "Please help me describe my technology requirement so I can complete the enquiry form."
        );
      });
    }

    agentForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const text = agentInput.value.trim();
      if (!text) return;

      appendMessage("user", text);
      conversation.push({ role: "user", content: text });
      agentInput.value = "";

      const endpoint =
        agentEndpoint.value.trim() ||
        "https://api.openai.com/v1/chat/completions";
      const model = agentModel.value.trim() || "gpt-4o-mini";
      const apiKey = agentApiKey.value.trim();

      if (!apiKey) {
        appendMessage(
          "assistant",
          "Open the settings panel and add an API key for an OpenAI-compatible endpoint."
        );
        agentSettingsPanel.hidden = false;
        agentApiKey.focus();
        return;
      }

      const pending = document.createElement("div");
      pending.className =
        "agent-message agent-message-assistant agent-message-pending";
      pending.textContent = "Thinking...";
      agentMessages.appendChild(pending);
      agentMessages.scrollTop = agentMessages.scrollHeight;

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + apiKey
          },
          body: JSON.stringify({
            model: model,
            messages: conversation,
            temperature: 0.3
          })
        });

        if (!response.ok) {
          throw new Error("The AI service returned HTTP " + response.status + ".");
        }

        const data = await response.json();
        const reply =
          data.choices &&
          data.choices[0] &&
          data.choices[0].message &&
          data.choices[0].message.content;

        pending.remove();
        if (!reply) throw new Error("The AI service returned no response.");

        appendMessage("assistant", reply);
        conversation.push({ role: "assistant", content: reply });
      } catch (error) {
        pending.remove();
        appendMessage(
          "assistant",
          "I could not connect to the AI service. " +
          (error instanceof Error ? error.message : "Please try again.")
        );
      }
    });
  }

  // CONTACT FORM

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const service = String(formData.get("service") || "").trim();
      const message = String(formData.get("message") || "").trim();

      if (!name || !email || !service || !message) {
        if (formStatus) {
          formStatus.textContent =
            "Please complete all fields before continuing.";
        }
        return;
      }

      const subject = encodeURIComponent(
        "Moro Digital enquiry: " + service
      );
      const body = encodeURIComponent(
        "Hello Moro Digital,\n\n" +
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        "Area of interest: " + service + "\n\n" +
        "Message:\n" + message + "\n\n" +
        "Sent from the Moro Digital website."
      );

      if (formStatus) {
        formStatus.textContent = "Opening your email application...";
      }

      window.location.href =
        "mailto:laiamsakiasmoro@gmail.com?subject=" +
        subject +
        "&body=" +
        body;
    });
  }

});
