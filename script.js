(() => {
  "use strict";

  /* =========================================================
     1. THEME TOGGLE (DARK DEFAULT / LIGHT MODE)
  ========================================================= */
  const rootEl = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    rootEl.setAttribute("data-theme", theme);
    if (themeToggleBtn) {
      const nextMode = theme === "dark" ? "light" : "dark";
      themeToggleBtn.setAttribute("aria-label", `Switch to ${nextMode} mode`);
      themeToggleBtn.setAttribute("title", `Switch to ${nextMode} mode`);
    }
    try {
      localStorage.setItem("darsh-portfolio-theme", theme);
    } catch (_) {
      // Ignore storage access errors in restricted contexts
    }
  }

  (function initTheme() {
    let savedTheme = "dark";
    try {
      const stored = localStorage.getItem("darsh-portfolio-theme");
      if (stored === "light" || stored === "dark") {
        savedTheme = stored;
      }
    } catch (_) {
      savedTheme = "dark";
    }
    applyTheme(savedTheme);
  })();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = rootEl.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* =========================================================
     2. MOBILE HAMBURGER MENU & ACTIVE NAV LINKING
  ========================================================= */
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const mainNav = document.getElementById("main-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  function setMenuOpen(isOpen) {
    if (!hamburgerBtn || !mainNav) return;
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    mainNav.classList.toggle("is-open", isOpen);
  }

  if (hamburgerBtn && mainNav) {
    hamburgerBtn.addEventListener("click", () => {
      const isExpanded = hamburgerBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isExpanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (
        mainNav.classList.contains("is-open") &&
        !mainNav.contains(event.target) &&
        !hamburgerBtn.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // Highlight active nav item as sections scroll into view
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("active", isMatch);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* =========================================================
     3. SCROLL REVEAL & ANIMATED SKILL PROGRESS BARS
  ========================================================= */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const skillCards = Array.from(document.querySelectorAll(".skill-card[data-skill]"));

  function animateSkillBar(card) {
    if (card.dataset.animated === "true") return;
    card.dataset.animated = "true";

    const target = Number(card.dataset.skill) || 0;
    const fillEl = card.querySelector(".skill-fill");
    const percentEl = card.querySelector(".skill-percent");

    if (fillEl) {
      requestAnimationFrame(() => {
        fillEl.style.width = `${target}%`;
      });
    }

    if (percentEl) {
      const duration = 950;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        percentEl.textContent = `${Math.round(eased * target)}%`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          percentEl.textContent = `${target}%`;
        }
      }

      requestAnimationFrame(tick);
    }
  }

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.delay) || 0;
          setTimeout(() => {
            el.classList.add("is-visible");
            if (el.matches(".skill-card[data-skill]")) {
              animateSkillBar(el);
            }
          }, delay);
          observer.unobserve(el);
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    skillCards.forEach(animateSkillBar);
  }

  /* =========================================================
     4. TOAST NOTIFICATION SYSTEM
  ========================================================= */
  const toastEl = document.getElementById("toast");
  const toastTitle = document.getElementById("toast-title");
  const toastMessage = document.getElementById("toast-message");
  const toastIcon = document.getElementById("toast-icon");
  const toastClose = document.getElementById("toast-close");
  let toastTimer = null;

  function showToast(title, message, variant = "success") {
    if (!toastEl || !toastTitle || !toastMessage) return;
    toastTitle.textContent = title;
    toastMessage.textContent = message;

    if (toastIcon) {
      toastIcon.classList.toggle("is-warning", variant === "warning");
    }

    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 5200);
  }

  if (toastClose && toastEl) {
    toastClose.addEventListener("click", () => {
      clearTimeout(toastTimer);
      toastEl.hidden = true;
    });
  }

  /* =========================================================
     5. AQUAZERO: LIVE DATA CENTER COOLING DEMO
  ========================================================= */
  const rackTempValue = document.getElementById("rack-temp-value");
  const rackTempDelta = document.getElementById("rack-temp-delta");
  const tempMeterFill = document.getElementById("temp-meter-fill");
  const cardTemp = document.getElementById("card-temp");

  const coolingStatusBadge = document.getElementById("cooling-status-badge");
  const coolingStatusText = document.getElementById("cooling-status-text");
  const coolingModeText = document.getElementById("cooling-mode-text");
  const coolingSubcaption = document.getElementById("cooling-subcaption");

  const flowRateValue = document.getElementById("flow-rate-value");
  const pumpRpmText = document.getElementById("pump-rpm-text");
  const flowMeterFill = document.getElementById("flow-meter-fill");

  const powerSavedValue = document.getElementById("power-saved-value");
  const powerMeterFill = document.getElementById("power-meter-fill");

  const workloadSlider = document.getElementById("workload-slider");
  const sliderLoadBadge = document.getElementById("slider-load-badge");
  const loadPercentLabel = document.getElementById("load-percent-label");
  const btnLoadSpike = document.getElementById("btn-load-spike");
  const btnResetLoad = document.getElementById("btn-reset-load");
  const telemetryLog = document.getElementById("telemetry-log");

  const bladeA1 = document.getElementById("blade-a1");
  const bladeB2 = document.getElementById("blade-b2");
  const bladeC3 = document.getElementById("blade-c3");
  const chillerLoop = document.getElementById("chiller-loop");

  const chartLine = document.getElementById("chart-line");
  const chartArea = document.getElementById("chart-area");

  const simState = {
    targetLoad: 38,
    currentTemp: 28.0,
    currentFlow: 12.4,
    currentPowerSaved: 41.8,
    history: Array.from({ length: 24 }, (_, i) => 27.8 + Math.sin(i * 0.45) * 0.3),
  };

  function setTelemetryLog(prefix, message) {
    if (!telemetryLog) return;
    telemetryLog.innerHTML = `<span class="log-prefix">[${prefix}]</span> ${message}`;
  }

  function renderSparkline(tempReadings, isWarning) {
    if (!chartLine || !chartArea || tempReadings.length < 2) return;
    const width = 420;
    const height = 110;
    const minT = 22;
    const maxT = 48;

    const points = tempReadings.map((t, idx) => {
      const x = (idx / (tempReadings.length - 1)) * width;
      const clamped = Math.max(minT, Math.min(maxT, t));
      const y = height - ((clamped - minT) / (maxT - minT)) * (height - 16) - 8;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });

    const linePath = points
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
      .join(" ");
    const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

    chartLine.setAttribute("d", linePath);
    chartArea.setAttribute("d", areaPath);
    chartLine.setAttribute("stroke", isWarning ? "#f59e0b" : "#38bdf8");
  }

  function updateDemoUI() {
    const load = simState.targetLoad;
    const temp = simState.currentTemp;
    const flow = simState.currentFlow;
    const saved = simState.currentPowerSaved;
    const isWarning = temp >= 34.0 || load >= 80;

    if (rackTempValue) rackTempValue.textContent = `${temp.toFixed(1)}°C`;
    if (rackTempDelta) {
      rackTempDelta.textContent = isWarning ? "Threshold ≥ 34°C exceeded" : "Target ≤ 32°C";
    }
    if (tempMeterFill) {
      const tempPct = Math.max(10, Math.min(100, ((temp - 20) / 28) * 100));
      tempMeterFill.style.width = `${tempPct.toFixed(0)}%`;
      tempMeterFill.classList.toggle("is-hot", isWarning);
    }
    if (cardTemp) {
      cardTemp.classList.toggle("is-hot", isWarning);
    }

    const statusLabel = isWarning ? "High Load Warning" : "Cooling ON - Optimal";
    if (coolingStatusBadge) {
      coolingStatusBadge.classList.toggle("status-warning", isWarning);
      coolingStatusBadge.classList.toggle("status-optimal", !isWarning);
    }
    if (coolingStatusText) coolingStatusText.textContent = statusLabel;
    if (coolingModeText) coolingModeText.textContent = statusLabel;
    if (coolingSubcaption) {
      coolingSubcaption.textContent = isWarning
        ? "Peak thermal surge — pumps boosted to max flow"
        : "Closed-loop PID liquid cooling steady";
    }

    const pumpPct = Math.min(100, Math.round((flow / 28) * 100));
    if (flowRateValue) flowRateValue.textContent = `${flow.toFixed(1)} L/min`;
    if (pumpRpmText) pumpRpmText.textContent = `Pump: ${pumpPct}% PWM`;
    if (flowMeterFill) flowMeterFill.style.width = `${pumpPct}%`;

    if (powerSavedValue) powerSavedValue.textContent = `${saved.toFixed(1)}%`;
    if (powerMeterFill) {
      powerMeterFill.style.width = `${Math.min(100, Math.round(saved * 1.85))}%`;
    }

    if (sliderLoadBadge) sliderLoadBadge.textContent = `${load}% Load`;
    if (loadPercentLabel) loadPercentLabel.textContent = `${load}%`;

    if (bladeA1) bladeA1.textContent = `${(temp - 0.4).toFixed(1)}°C`;
    if (bladeB2) bladeB2.textContent = `${(temp + 0.2).toFixed(1)}°C`;
    if (bladeC3) bladeC3.textContent = `${(temp + 0.6).toFixed(1)}°C`;
    if (chillerLoop) {
      const loopTemp = 18.2 + (load / 100) * 3.4;
      chillerLoop.textContent = `${loopTemp.toFixed(1)}°C`;
    }

    renderSparkline(simState.history, isWarning);
  }

  function stepSimulation() {
    const load = simState.targetLoad;
    // Equilibrium target curves calibrated around 28°C @ 38% load and ~41°C @ 95% spike
    const jitter = (Math.random() - 0.5) * 0.24;
    const targetTemp = 23.0 + (load - 20) * 0.278 + jitter;
    const targetFlow = 8.4 + (load - 20) * 0.245 + jitter * 0.4;
    const targetSaved = Math.max(24.0, 45.2 - (load - 20) * 0.19 + jitter * 0.3);

    // Responsive exponential smoothing
    simState.currentTemp += (targetTemp - simState.currentTemp) * 0.36;
    simState.currentFlow += (targetFlow - simState.currentFlow) * 0.38;
    simState.currentPowerSaved += (targetSaved - simState.currentPowerSaved) * 0.32;

    simState.history.push(simState.currentTemp);
    if (simState.history.length > 24) {
      simState.history.shift();
    }

    updateDemoUI();
  }

  if (workloadSlider) {
    workloadSlider.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      simState.targetLoad = val;
      if (val >= 80) {
        setTelemetryLog("ALERT", `Compute load at ${val}% — High Load Warning active; pump flow scaling up.`);
      } else {
        setTelemetryLog("SYS", `Workload set to ${val}% — Aquazero modulating coolant flow dynamically.`);
      }
      stepSimulation();
    });
  }

  if (btnLoadSpike) {
    btnLoadSpike.addEventListener("click", () => {
      simState.targetLoad = 95;
      if (workloadSlider) workloadSlider.value = "95";
      // Give immediate responsive jump so judges see real-time spike reaction right away
      simState.currentTemp = Math.max(simState.currentTemp, 36.8);
      simState.currentFlow = Math.max(simState.currentFlow, 23.6);
      setTelemetryLog(
        "ALERT",
        "Simulated Server Load Spike (95%)! High Load Warning triggered — liquid cooling pump boosted."
      );
      stepSimulation();
    });
  }

  if (btnResetLoad) {
    btnResetLoad.addEventListener("click", () => {
      simState.targetLoad = 38;
      if (workloadSlider) workloadSlider.value = "38";
      simState.currentTemp = 28.0;
      simState.currentFlow = 12.4;
      simState.currentPowerSaved = 41.8;
      setTelemetryLog(
        "SYS",
        "Normal load restored (38%). Cooling ON - Optimal stabilized at 28.0°C."
      );
      stepSimulation();
    });
  }

  // Initialize and start live simulation interval
  updateDemoUI();
  setInterval(stepSimulation, 750);

  /* =========================================================
     6. PROJECTS MODAL POPUP
  ========================================================= */
  const PROJECTS_DATA = {
    aquazero: {
      category: "Hardware + Software",
      title: "Aquazero — Smart Data Center Cooling System",
      summary:
        "Hardware + Software hybrid cooling architecture designed to reduce data center thermal load and energy consumption.",
      problem:
        "Conventional air-based CRAC data center cooling wastes massive electrical energy during fluctuating server workloads and struggles with localized hot spots on high-density compute blades.",
      highlights: [
        "Distributed thermal and liquid-flow sensor network wired to an embedded microcontroller controller (C++).",
        "Closed-loop PID pump modulation that dynamically scales coolant flow rate based on real-time rack heat signatures.",
        "Python telemetry ingestion pipeline streaming rack temperature, flow rate, and power savings metrics.",
        "Interactive web dashboard featuring instant spike alerts and live efficiency comparison against legacy air cooling.",
      ],
      tech: ["IoT", "Sensors", "Python", "C++", "Web Dashboard"],
      githubUrl: "https://github.com/darshpatidar/aquazero-smart-cooling",
      demoUrl: "#live-demo",
      demoIsInternal: true,
    },
    "jal-suraksha": {
      category: "IoT & Water Conservation",
      title: "Jal Suraksha Kavach — Smart Water Management System",
      summary:
        "Real-time water level monitoring, flood alert, and automated water conservation system.",
      problem:
        "Urban storage tanks and flood-prone drainage zones suffer from overflow wastage, delayed flood warnings, and manual pump mismanagement.",
      highlights: [
        "Ultrasonic and flow sensors running on Embedded C/C++ microcontrollers for continuous water-level telemetry.",
        "Automated relay shutoff and valve actuation to eliminate tank overflow and conserve fresh water.",
        "Multi-threshold flood warning triggers with instant status indicators for early evacuation or drainage control.",
        "Lightweight HTML/CSS/JS monitoring interface displaying tank levels, active valves, and alert history.",
      ],
      tech: ["Embedded C/C++", "IoT", "Sensors", "HTML/CSS/JS"],
      githubUrl: "https://github.com/darshpatidar/jal-suraksha-kavach",
      demoUrl: "#jal-suraksha-demo",
      demoIsInternal: false,
    },
    "portfolio-ui": {
      category: "Frontend & UI/UX",
      title: "Interactive Developer Portfolio & UI/UX System",
      summary:
        "Responsive dark-mode personal portfolio featuring real-time telemetry simulation and interactive modals.",
      problem:
        "Static developer resumes rarely demonstrate both UI/UX craft and real-time systems engineering intuition in a single interactive experience.",
      highlights: [
        "Custom dark-mode glassmorphic design system with seamless light-mode theme persistence.",
        "Live interactive Aquazero telemetry simulation built in pure Vanilla JavaScript and dynamic SVG charts.",
        "Accessible project detail modals with keyboard navigation, focus restoration, and IntersectionObserver reveal animations.",
        "Mobile-first responsive navigation with hamburger drawer and direct mailto-integrated contact workflow.",
      ],
      tech: ["HTML5", "CSS3", "JavaScript", "UI/UX Design"],
      githubUrl: "https://github.com/darshpatidar/developer-portfolio",
      demoUrl: "#home",
      demoIsInternal: true,
    },
  };

  const projectCards = Array.from(document.querySelectorAll(".project-card[data-project-id]"));
  const modalBackdrop = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalProblem = document.getElementById("modal-problem");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTech = document.getElementById("modal-tech");
  const modalGithubLink = document.getElementById("modal-github-link");
  const modalDemoLink = document.getElementById("modal-demo-link");

  let lastFocusedTrigger = null;

  function openProjectModal(projectId, triggerEl) {
    const project = PROJECTS_DATA[projectId];
    if (!project || !modalBackdrop) return;

    lastFocusedTrigger = triggerEl || document.activeElement;

    modalCategory.textContent = project.category;
    modalTitle.textContent = project.title;
    modalSummary.textContent = project.summary;
    modalProblem.textContent = project.problem;

    modalHighlights.innerHTML = "";
    project.highlights.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalTech.innerHTML = "";
    project.tech.forEach((tech) => {
      const span = document.createElement("span");
      span.textContent = tech;
      modalTech.appendChild(span);
    });

    modalGithubLink.setAttribute("href", project.githubUrl);
    modalDemoLink.setAttribute("href", project.demoUrl);
    modalDemoLink.dataset.internal = String(project.demoIsInternal);

    modalBackdrop.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => {
      modalBackdrop.classList.add("is-open");
      if (modalCloseBtn) modalCloseBtn.focus();
    });
  }

  function closeProjectModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    setTimeout(() => {
      modalBackdrop.hidden = true;
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
        lastFocusedTrigger.focus();
      }
    }, 200);
  }

  projectCards.forEach((card) => {
    const id = card.dataset.projectId;
    card.addEventListener("click", () => openProjectModal(id, card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openProjectModal(id, card);
      }
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeProjectModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) {
        closeProjectModal();
      }
    });
  }

  if (modalGithubLink) {
    modalGithubLink.addEventListener("click", (event) => {
      event.preventDefault();
      showToast(
        "Placeholder GitHub Link",
        "Repository link is a placeholder — connect Darsh's live GitHub repo URL here."
      );
    });
  }

  if (modalDemoLink) {
    modalDemoLink.addEventListener("click", (event) => {
      const isInternal = modalDemoLink.dataset.internal === "true";
      if (isInternal) {
        closeProjectModal();
      } else {
        event.preventDefault();
        showToast(
          "Placeholder Live Demo Link",
          "Jal Suraksha Kavach hardware telemetry demo link placeholder — ready for live deployment URL."
        );
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (modalBackdrop && !modalBackdrop.hidden) {
        closeProjectModal();
      } else if (mainNav && mainNav.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    }
  });

  /* =========================================================
     7. CONTACT FORM (DIRECT MAILTO + TOAST CONFIRMATION)
  ========================================================= */
  const contactForm = document.getElementById("contact-form");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = document.getElementById("visitor-name");
      const emailInput = document.getElementById("visitor-email");
      const messageInput = document.getElementById("visitor-message");

      const name = nameInput ? nameInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";
      const message = messageInput ? messageInput.value.trim() : "";

      if (!name) {
        showToast("Missing Name", "Please enter your name before sending.", "warning");
        if (nameInput) nameInput.focus();
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email)) {
        showToast("Invalid Email", "Please enter a valid email address.", "warning");
        if (emailInput) emailInput.focus();
        return;
      }

      if (!message) {
        showToast("Missing Message", "Please describe your message or inquiry.", "warning");
        if (messageInput) messageInput.focus();
        return;
      }

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(
        `Hello Darsh,\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n\n— Sent from Darsh Patidar Developer Portfolio`
      );
      const mailtoHref = `mailto:34darsh@gmail.com?subject=${subject}&body=${body}`;

      // Trigger direct mailto action cleanly
      const tempLink = document.createElement("a");
      tempLink.href = mailtoHref;
      tempLink.style.display = "none";
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);

      showToast(
        "Email Ready for 34darsh@gmail.com",
        `Opening your email client with a pre-filled message from ${name}.`
      );

      contactForm.reset();
    });
  }
})();

