/* =====================================================
   MORO DIGITAL — WEBSITE JAVASCRIPT
   Cloudflare Worker AI connection
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const API_URL = "https://morodigital-api.laiamsakiasmoro.workers.dev/chat";

  // Responsive navigation and active-section tracking
  const header = document.querySelector(".header");
  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");
  const navLinks = navigation ? Array.from(navigation.querySelectorAll('a[href^="#"]')) : [];

  function closeNavigation() {
    if (!menuToggle || !navigation) return;
    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    navLinks.forEach(link => link.addEventListener("click", closeNavigation));

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeNavigation();
    });

    document.addEventListener("click", event => {
      if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) {
        closeNavigation();
      }
    });
  }

  // Keep the current section highlighted as visitors scroll.
  const trackedSections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const active = link.getAttribute("href") === "#" + entry.target.id;
          if (active) link.setAttribute("aria-current", "location");
          else if (link.getAttribute("aria-current") === "location" || link.getAttribute("aria-current") === "page") {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-22% 0px -65% 0px", threshold: 0 });

    trackedSections.forEach(section => sectionObserver.observe(section));
  }

  if (header) {
    const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  // Current year
  const currentYear = document.getElementById("currentYear");
  if (currentYear) currentYear.textContent = new Date().getFullYear();

  // AI assistant
  const agentLauncher = document.getElementById("agentLauncher");
  const agentPanel = document.getElementById("agentPanel");
  const agentClose = document.getElementById("agentClose");
  const agentForm = document.getElementById("agentForm");
  const agentInput = document.getElementById("agentInput");
  const agentMessages = document.getElementById("agentMessages");

  function addMessage(message, role) {
    if (!agentMessages) return null;

    const item = document.createElement("div");
    item.className = role === "user"
      ? "agent-message agent-message-user"
      : "agent-message agent-message-assistant";

    const text = document.createElement("div");
    text.textContent = message;
    item.appendChild(text);
    agentMessages.appendChild(item);
    agentMessages.scrollTop = agentMessages.scrollHeight;
    return item;
  }

  function setAssistantOpen(open) {
    if (!agentPanel) return;
    agentPanel.hidden = !open;
    agentPanel.classList.toggle("active", open);
    // The hidden attribute controls visibility; CSS restores the panel grid layout.
    if (agentLauncher) agentLauncher.setAttribute("aria-expanded", String(open));
    if (open && agentInput) agentInput.focus();
  }

  if (agentLauncher) {
    agentLauncher.addEventListener("click", () => setAssistantOpen(true));
  }

  if (agentClose) {
    agentClose.addEventListener("click", () => {
      setAssistantOpen(false);
      if (agentLauncher) agentLauncher.focus();
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && agentPanel && !agentPanel.hidden) {
      setAssistantOpen(false);
      if (agentLauncher) agentLauncher.focus();
    }
  });

  const conversation = [];

  function getReply(data) {
    if (!data || typeof data !== "object") return "";
    if (typeof data.reply === "string") return data.reply;
    if (typeof data.response === "string") return data.response;
    if (typeof data.output === "string") return data.output;
    if (typeof data.message === "string") return data.message;
    if (data.choices && data.choices[0] &&
        data.choices[0].message &&
        typeof data.choices[0].message.content === "string") {
      return data.choices[0].message.content;
    }
    if (data.output_text && typeof data.output_text === "string") {
      return data.output_text;
    }
    return "";
  }

  function safeHttpUrl(url, fallback) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
    } catch {
      // Fall back to the trusted newsroom URL below.
    }
    return fallback;
  }

  async function sendMessage(message, loadingElement) {
    const requestMessages = conversation.concat({ role: "user", content: message }).slice(-12);

    const requestBody = {
      message: message,
      prompt: message,
      messages: requestMessages
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        mode: "cors",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(requestBody)
      });

      const rawText = await response.text();
      let data = {};

      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          "The server returned an unreadable response (HTTP " +
          response.status + ")."
        );
      }

      if (!response.ok) {
        const serverError = data.error || data.message ||
          data.detail || ("HTTP " + response.status);
        throw new Error(String(serverError));
      }

      const reply = getReply(data);
      if (!reply) {
        throw new Error(
          data.error || "The server responded, but did not provide an AI reply."
        );
      }

      conversation.push({ role: "user", content: message });
      conversation.push({ role: "assistant", content: reply });

      if (loadingElement) {
        const textNode = loadingElement.querySelector("div");
        if (textNode) textNode.textContent = reply;
      }
    } catch (error) {
      console.error("Moro Digital AI connection error:", error);

      let explanation = error && error.message ? error.message : "Unknown connection error.";

      if (error && error.name === "AbortError") {
        explanation = "The AI server took too long to respond. Please try again.";
      } else if (error instanceof TypeError) {
        explanation =
          "The browser could not reach the AI server. Check the Cloudflare Worker URL and its CORS settings.";
      }

      if (loadingElement) {
        const textNode = loadingElement.querySelector("div");
        if (textNode) {
          textNode.textContent =
            "AI connection problem: " + explanation +
            " Please contact Moro Digital if this continues.";
        }
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }

  if (agentForm && agentInput) {
    agentForm.addEventListener("submit", async event => {
      event.preventDefault();

      const message = agentInput.value.trim();
      if (!message) return;

      addMessage(message, "user");
      agentInput.value = "";
      agentInput.disabled = true;

      const submitButton = agentForm.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;

      const loadingElement = addMessage("Connecting to Moro Digital AI...", "assistant");
      await sendMessage(message, loadingElement);

      agentInput.disabled = false;
      if (submitButton) submitButton.disabled = false;
      agentInput.focus();
    });
  }

  // Public WordPress newsroom feed (read-only; no credentials in the browser)
  const newsroomFeed = document.getElementById("newsroomFeed");
  if (newsroomFeed) {
    const newsroomFallbackUrl = "https://morodigitalconsultancy.wordpress.com/news-updates/";
    const newsroomApi = "https://public-api.wordpress.com/rest/v1.1/sites/morodigitalconsultancy.wordpress.com/posts/?number=3&status=publish";
    const feedController = new AbortController();
    const feedTimeoutId = setTimeout(() => feedController.abort(), 10000);

    newsroomFeed.setAttribute("aria-busy", "true");
    fetch(newsroomApi, {
      headers: { "Accept": "application/json" },
      signal: feedController.signal
    })
      .then(response => {
        if (!response.ok) throw new Error("Newsroom feed unavailable");
        return response.json();
      })
      .then(data => {
        const posts = Array.isArray(data.posts) ? data.posts : [];
        newsroomFeed.replaceChildren();
        newsroomFeed.setAttribute("aria-busy", "false");
        if (!posts.length) {
          const empty = document.createElement("p");
          empty.className = "newsroom-status";
          empty.textContent = "No published stories are available yet. Visit the newsroom for updates.";
          newsroomFeed.appendChild(empty);
          return;
        }
        posts.forEach(post => {
          const card = document.createElement("article");
          card.className = "newsroom-card";
          const date = document.createElement("time");
          date.className = "newsroom-date";
          date.textContent = post.date ? new Date(post.date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";
          const heading = document.createElement("h3");
          heading.textContent = post.title || "News update";
          const excerpt = document.createElement("p");
          const parsedExcerpt = new DOMParser().parseFromString(post.excerpt || "", "text/html");
          excerpt.textContent = (parsedExcerpt.body.textContent || "Read the full story.").trim();
          const link = document.createElement("a");
          link.href = safeHttpUrl(post.URL, newsroomFallbackUrl);
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "Read story ↗";
          card.append(date, heading, excerpt, link);
          newsroomFeed.appendChild(card);
        });
      })
      .catch(error => {
        console.warn("Moro Digital newsroom feed:", error);
        newsroomFeed.replaceChildren();
        newsroomFeed.setAttribute("aria-busy", "false");
        const message = document.createElement("p");
        message.className = "newsroom-status";
        message.textContent = "The live feed is temporarily unavailable. You can still visit the WordPress newsroom.";
        newsroomFeed.appendChild(message);
      })
      .finally(() => clearTimeout(feedTimeoutId));
  }

  // Contact form: prepare an email
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();

      const formData = new FormData(contactForm);
      const name = formData.get("name") || "";
      const email = formData.get("email") || "";
      const service = formData.get("service") || "General enquiry";
      const message = formData.get("message") || "";

      const subject = "Moro Digital enquiry: " + service;
      const body = "Name: " + name + "\nEmail: " + email +
        "\nService: " + service + "\n\n" + message;

      if (formStatus) formStatus.textContent = "Opening your email application...";
      window.location.href =
        "mailto:laiamsakiasmoro@gmail.com?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }

  // Optional button: open the AI assistant and transfer enquiry details
  const agentEnquiry = document.getElementById("agentEnquiry");
  if (agentEnquiry) {
    agentEnquiry.addEventListener("click", () => {
      const name = document.getElementById("name")?.value || "";
      const service = document.getElementById("service")?.value || "";
      const message = document.getElementById("message")?.value || "";

      setAssistantOpen(true);

      if (agentInput) {
        agentInput.value = [
          "Please help me prepare a professional enquiry for Moro Digital.",
          name ? "My name: " + name : "",
          service ? "Service required: " + service : "",
          message ? "My requirements: " + message : ""
        ].filter(Boolean).join("\n");
        agentInput.focus();
      }
    });
  }
});
