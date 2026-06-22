/* -------------------------------------------------------------
   GABUTSPHERE CORE ROUTER & CONTROLLER - app.js
   ------------------------------------------------------------- */

// Global State
const state = {
  activeSection: "home",
  theme: "dark",
  activeCVTab: "experience",
  activeTool: null,
};

// DOM Elements
const sections = document.querySelectorAll(".section");
const navLinks = document.querySelectorAll(".nav-link");
const menuToggle = document.getElementById("menu-toggle");
const navLinksContainer = document.querySelector(".nav-links");
const themeToggle = document.getElementById("theme-toggle");
const currentYearSpan = document.getElementById("current-year");
const contactForm = document.getElementById("contact-form");
const contactModal = document.getElementById("modal-contact-success");
const closeContactModalBtn = document.getElementById("close-contact-modal");
const toastEl = document.getElementById("toast");
const toastMessageEl = document.getElementById("toast-message");

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  setupNavigation();
  loadCVData();
  setupTimelineTabs();
  setupContactForm();
  setupToolsDashboard();
  initGlobalBackground();
  initCustomCursor();
  initScrollReveal();

  // Set current year in footer
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }
});

/* -------------------------------------------------------------
   THEME MANAGER
   ------------------------------------------------------------- */
function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "dark";
  state.theme = savedTheme;

  if (savedTheme === "light") {
    document.body.classList.remove("dark-theme");
    document.body.classList.add("light-theme");
  } else {
    document.body.classList.remove("light-theme");
    document.body.classList.add("dark-theme");
  }

  themeToggle.addEventListener("click", () => {
    if (state.theme === "dark") {
      document.body.classList.replace("dark-theme", "light-theme");
      state.theme = "light";
    } else {
      document.body.classList.replace("light-theme", "dark-theme");
      state.theme = "dark";
    }
    localStorage.setItem("theme", state.theme);
    showToast(
      `Tema diganti ke Mode ${state.theme === "dark" ? "Gelap" : "Terang"}!`,
    );
  });
}

/* -------------------------------------------------------------
   SPA ROUTER / NAVIGATION
   ------------------------------------------------------------- */
function setupNavigation() {
  const handleHash = () => {
    const hash = window.location.hash.replace("#", "") || "home";
    navigateToSection(hash);
  };

  window.addEventListener("hashchange", handleHash);

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = link.getAttribute("href").replace("#", "");
      window.location.hash = targetId;
      navLinksContainer.classList.remove("mobile-show");
    });
  });

  menuToggle.addEventListener("click", () => {
    navLinksContainer.classList.toggle("mobile-show");
  });

  handleHash();
}

function navigateToSection(sectionId) {
  const currentSection = document.querySelector(".section.active-section");
  const targetSection = document.getElementById(sectionId);
  if (!targetSection) return;

  if (state.activeSection === "tools" && sectionId !== "tools") {
    closeActiveTool();
  }

  state.activeSection = sectionId;

  if (currentSection && currentSection !== targetSection) {
    currentSection.classList.add("exit-section");

    setTimeout(() => {
      sections.forEach((sec) => {
        sec.classList.remove("active-section");
        sec.classList.remove("exit-section");
      });

      targetSection.classList.add("active-section");

      navLinks.forEach((link) => {
        link.classList.remove("active");
        if (link.getAttribute("href") === `#${sectionId}`) {
          link.classList.add("active");
        }
      });

      if (sectionId === "about") {
        animateSkillsBars();
      }
    }, 300); // Duration matches style.css transition
  } else {
    sections.forEach((sec) => {
      sec.classList.remove("active-section");
    });
    targetSection.classList.add("active-section");

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${sectionId}`) {
        link.classList.add("active");
      }
    });

    if (sectionId === "about") {
      animateSkillsBars();
    }
  }
}

/* -------------------------------------------------------------
   PORTFOLIO & CV DATA LOADER
   ------------------------------------------------------------- */
function loadCVData() {
  const cv = window.cvData;
  if (!cv) return;

  // Profile Detail
  document.getElementById("profile-name-hero").textContent = cv.profile.name;
  document.getElementById("profile-name").textContent = cv.profile.name;
  document.getElementById("profile-title").textContent = cv.profile.title;
  document.getElementById("profile-location").textContent = cv.profile.location;
  document.getElementById("profile-bio").textContent = cv.profile.bio;

  const initials = cv.profile.name
    .split(" ")
    .map((n) => n[0])
    .join("");
  document.getElementById("avatar-fallback").textContent = initials;

  // Skills
  const skillsList = document.getElementById("skills-list");
  skillsList.innerHTML = "";
  cv.skills.forEach((skill) => {
    const skillEl = document.createElement("div");
    skillEl.className = "skill-item";
    skillEl.innerHTML = `
            <div class="skill-info">
                <span>${skill.name}</span>
                <span>${skill.level}%</span>
            </div>
            <div class="skill-bar-bg">
                <div class="skill-bar-fill" data-level="${skill.level}"></div>
            </div>
        `;
    skillsList.appendChild(skillEl);
  });

  // Projects
  const projectsList = document.getElementById("projects-list");
  projectsList.innerHTML = "";
  cv.projects.forEach((project) => {
    const projCard = document.createElement("div");
    projCard.className = "project-card glass-card";

    let tagsHtml = "";
    project.tags.forEach((t) => {
      tagsHtml += `<span class="tag">${t}</span>`;
    });

    projCard.innerHTML = `
            <div class="project-info">
                <span class="project-category">${project.category}</span>
                <h4>${project.title}</h4>
                <p class="project-desc">${project.description}</p>
                <div class="project-tags">${tagsHtml}</div>
            </div>
            <a href="${project.link}" class="project-link">
                Selengkapnya <i class="fa-solid fa-arrow-right-long"></i>
            </a>
        `;
    projectsList.appendChild(projCard);
  });

  renderTimeline("experience");
}

function renderTimeline(type) {
  const cv = window.cvData;
  if (!cv) return;

  const timelineContent = document.getElementById("timeline-content");
  timelineContent.innerHTML = "";

  const items = cv[type] || [];
  items.forEach((item) => {
    const timelineItem = document.createElement("div");
    timelineItem.className = "timeline-item";

    const titleText = type === "experience" ? item.role : item.degree;
    const subtitleText =
      type === "experience" ? item.company : item.institution;

    timelineItem.innerHTML = `
            <div class="timeline-dot"></div>
            <div class="timeline-meta">
                <h4>${titleText}</h4>
                <span>${subtitleText} &bull; ${item.period}</span>
            </div>
            <p class="timeline-desc">${item.description}</p>
        `;
    timelineContent.appendChild(timelineItem);
  });
}

function setupTimelineTabs() {
  const tabExp = document.getElementById("tab-experience");
  const tabEdu = document.getElementById("tab-education");

  tabExp.addEventListener("click", () => {
    tabExp.classList.add("active");
    tabEdu.classList.remove("active");
    state.activeCVTab = "experience";
    renderTimeline("experience");
  });

  tabEdu.addEventListener("click", () => {
    tabEdu.classList.add("active");
    tabExp.classList.remove("active");
    state.activeCVTab = "education";
    renderTimeline("education");
  });
}

function animateSkillsBars() {
  setTimeout(() => {
    const fills = document.querySelectorAll(".skill-bar-fill");
    fills.forEach((fill) => {
      const level = fill.getAttribute("data-level");
      fill.style.width = `${level}%`;
    });
  }, 150);
}

/* -------------------------------------------------------------
   CONTACT FORM HANDLER
   ------------------------------------------------------------- */
function setupContactForm() {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const btn = document.getElementById("submit-form-btn");
    const origText = btn.innerHTML;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Mengirim...`;
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = origText;
      btn.disabled = false;

      contactModal.classList.add("active-modal");
      contactForm.reset();
    }, 1500);
  });

  closeContactModalBtn.addEventListener("click", () => {
    contactModal.classList.remove("active-modal");
  });

  contactModal.addEventListener("click", (e) => {
    if (e.target === contactModal) {
      contactModal.classList.remove("active-modal");
    }
  });
}

/* -------------------------------------------------------------
   ACTIVE TOOLS DASHBOARD MANAGER
   ------------------------------------------------------------- */
function setupToolsDashboard() {
  const toolCards = document.querySelectorAll(".tool-card");
  const toolsGrid = document.querySelector(".tools-grid");
  const activeToolPanel = document.getElementById("active-tool-panel");
  const closeToolBtn = document.getElementById("close-tool-btn");
  const toolViews = document.querySelectorAll(".tool-view");

  toolCards.forEach((card) => {
    card.addEventListener("click", () => {
      const toolName = card.getAttribute("data-tool");
      launchTool(toolName);
    });
  });

  closeToolBtn.addEventListener("click", () => {
    closeActiveTool();
  });

  function launchTool(toolName) {
    state.activeTool = toolName;

    toolsGrid.style.display = "none";
    activeToolPanel.style.display = "block";

    toolViews.forEach((view) => {
      view.classList.remove("active-view");
    });
    const targetView = document.getElementById(`view-${toolName}`);
    if (targetView) {
      targetView.classList.add("active-view");
    }

    // Initialize tool logic using window object methods
    switch (toolName) {
      case "particles":
        if (window.initParticlesTool) window.initParticlesTool();
        break;
      case "quiz":
        if (window.initQuizTool) window.initQuizTool();
        break;
      case "wheel":
        if (window.initWheelTool) window.initWheelTool();
        break;
      case "cipher":
        if (window.initCipherTool) window.initCipherTool();
        break;
    }

    showToast(`Membuka tool: ${cardTitle(toolName)}`);
  }

  function closeActiveTool() {
    if (!state.activeTool) return;

    if (window.destroyActiveTool) window.destroyActiveTool(state.activeTool);

    state.activeTool = null;

    activeToolPanel.style.display = "none";
    toolsGrid.style.display = "grid";
  }

  function cardTitle(name) {
    switch (name) {
      case "particles":
        return "Kanvas Partikel Neon";
      case "quiz":
        return "Kuis Kenali Kafha";
      case "wheel":
        return "Roda Keputusan";
      case "cipher":
        return "Portal Sandi Cyberpunk";
      default:
        return "Alat";
    }
  }
}

window.closeActiveTool = function () {
  const activeToolPanel = document.getElementById("active-tool-panel");
  const toolsGrid = document.querySelector(".tools-grid");
  if (state.activeTool) {
    if (window.destroyActiveTool) window.destroyActiveTool(state.activeTool);
    state.activeTool = null;
    if (activeToolPanel) activeToolPanel.style.display = "none";
    if (toolsGrid) toolsGrid.style.display = "grid";
  }
};

/* -------------------------------------------------------------
   TOAST SYSTEM
   ------------------------------------------------------------- */
function showToast(message, duration = 3000) {
  toastMessageEl.textContent = message;
  toastEl.classList.add("show");

  if (window.toastTimeout) {
    clearTimeout(window.toastTimeout);
  }

  window.toastTimeout = setTimeout(() => {
    toastEl.classList.remove("show");
  }, duration);
}

// Share toast function to the window namespace
window.showToast = showToast;

/* -------------------------------------------------------------
   GLOBAL CANVAS BACKGROUND NETWORK
   ------------------------------------------------------------- */
function initGlobalBackground() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let dots = [];
  const maxDots = 70;
  const connectionDist = 120;

  // Mouse tracking for background
  let bgMouse = { x: null, y: null };
  window.addEventListener("mousemove", (e) => {
    bgMouse.x = e.clientX;
    bgMouse.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => {
    bgMouse.x = null;
    bgMouse.y = null;
  });

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    generateDots();
  };

  class Dot {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r = Math.random() * 2 + 1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle =
        state.theme === "dark"
          ? "rgba(139, 92, 246, 0.3)"
          : "rgba(124, 58, 237, 0.15)";
      ctx.fill();
    }
  }

  function generateDots() {
    dots = [];
    for (let i = 0; i < maxDots; i++) {
      dots.push(new Dot());
    }
  }

  let animationFrameId;
  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    dots.forEach((dot) => {
      dot.update();
      dot.draw();
    });

    ctx.lineWidth = 0.55;
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dist = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y);
        if (dist < connectionDist) {
          const alpha =
            (1 - dist / connectionDist) *
            (state.theme === "dark" ? 0.08 : 0.05);
          ctx.strokeStyle =
            state.theme === "dark"
              ? `rgba(139, 92, 246, ${alpha})`
              : `rgba(124, 58, 237, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.stroke();
        }
      }
    }

    // Connect mouse to dots dynamically
    if (bgMouse.x !== null && bgMouse.y !== null) {
      for (let i = 0; i < dots.length; i++) {
        const dist = Math.hypot(dots[i].x - bgMouse.x, dots[i].y - bgMouse.y);
        if (dist < connectionDist + 30) {
          const alpha =
            (1 - dist / (connectionDist + 30)) *
            (state.theme === "dark" ? 0.15 : 0.08);
          ctx.strokeStyle =
            state.theme === "dark"
              ? `rgba(139, 92, 246, ${alpha})`
              : `rgba(124, 58, 237, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(bgMouse.x, bgMouse.y);
          ctx.stroke();
        }
      }
    }

    animationFrameId = requestAnimationFrame(animate);
  };

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  animate();
}

/* -------------------------------------------------------------
   CUSTOM CURSOR SYSTEM
   ------------------------------------------------------------- */
function initCustomCursor() {
  const cursor = document.getElementById("custom-cursor");
  const dot = document.querySelector(".custom-cursor-dot");
  const ring = document.querySelector(".custom-cursor-ring");

  if (!cursor || !dot || !ring) return;

  // Detect touch device
  const isTouchDevice =
    "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (isTouchDevice) {
    cursor.style.display = "none";
    return;
  }

  let mouseX = 0,
    mouseY = 0;
  let ringX = 0,
    ringY = 0;
  let isHovering = false;
  let isMagnetic = false;
  let targetEl = null;

  document.body.classList.add("has-custom-cursor");
  cursor.style.display = "block";

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (cursor.style.opacity === "0" || cursor.style.opacity === "") {
      cursor.style.opacity = "1";
    }
  });

  document.addEventListener("mouseleave", () => {
    cursor.style.opacity = "0";
  });

  document.addEventListener("mouseenter", () => {
    cursor.style.opacity = "1";
  });

  const interactiveSelectors =
    'a, button, select, input, textarea, [role="button"], .tool-card, .glass-card, .cv-tab-btn, .custom-select, input[type="range"]';

  document.addEventListener("mouseover", (e) => {
    const target = e.target.closest(interactiveSelectors);
    if (target) {
      isHovering = true;
      cursor.classList.add("hovered");

      if (
        target.classList.contains("btn") ||
        target.classList.contains("btn-icon") ||
        target.closest(".nav-links") ||
        target.classList.contains("cv-tab-btn") ||
        target.classList.contains("close-tool-btn") ||
        target.classList.contains("nav-logo") ||
        target.classList.contains("tool-card")
      ) {
        isMagnetic = true;
        targetEl = target;
        cursor.classList.add("magnetic");
      }
    }
  });

  document.addEventListener("mouseout", (e) => {
    const target = e.target.closest(interactiveSelectors);
    if (target) {
      isHovering = false;
      isMagnetic = false;
      targetEl = null;
      cursor.classList.remove("hovered");
      cursor.classList.remove("magnetic");
    }
  });

  const animateCursor = () => {
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;

    if (isMagnetic && targetEl) {
      const rect = targetEl.getBoundingClientRect();
      const targetX = rect.left + rect.width / 2;
      const targetY = rect.top + rect.height / 2;

      ringX += (targetX - ringX) * 0.25;
      ringY += (targetY - ringY) * 0.25;
    } else {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
    }

    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;

    requestAnimationFrame(animateCursor);
  };

  mouseX = -100;
  mouseY = -100;
  ringX = -100;
  ringY = -100;

  animateCursor();
}

/* -------------------------------------------------------------
   SCROLL REVEAL SYSTEM
   ------------------------------------------------------------- */
function initScrollReveal() {
  const revealTargets = document.querySelectorAll(
    ".about-card, .cv-container, .project-card, .tool-card, .contact-info, .contact-form-card, .section-header",
  );

  revealTargets.forEach((target) => {
    target.classList.add("reveal-element");
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px -40px 0px",
    },
  );

  revealTargets.forEach((target) => {
    observer.observe(target);
  });
}
