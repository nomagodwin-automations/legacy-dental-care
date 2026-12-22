/* Mobile navigation */
const menuToggle = document.getElementById("menuToggle");
const primaryNav = document.getElementById("primaryNav");

function closeNavigation() {
  primaryNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  primaryNav.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation",
  );
});

primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeNavigation);
});

/* Hero photo slideshow */
const heroSlideshow = document.querySelector(".hero-slideshow");

if (heroSlideshow) {
  const heroSlides = Array.from(heroSlideshow.querySelectorAll(".hero-slide"));
  const heroDots = Array.from(
    heroSlideshow.querySelectorAll(".hero-slide-dot"),
  );
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  let heroSlideIndex = 0;
  let heroSlideTimer;
  let touchStartX = 0;

  function showHeroSlide(index) {
    heroSlideIndex =
      (index + heroSlides.length) % heroSlides.length;

    heroSlides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === heroSlideIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    heroDots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === heroSlideIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", String(isActive));
      dot.tabIndex = isActive ? 0 : -1;
    });
  }

  function stopHeroSlideshow() {
    window.clearInterval(heroSlideTimer);
  }

  function startHeroSlideshow() {
    stopHeroSlideshow();
    if (!prefersReducedMotion.matches) {
      heroSlideTimer = window.setInterval(() => {
        showHeroSlide(heroSlideIndex + 1);
      }, 5500);
    }
  }

  heroDots.forEach((dot, dotIndex) => {
    dot.addEventListener("click", () => {
      showHeroSlide(dotIndex);
      startHeroSlideshow();
    });
  });

  heroSlideshow.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  heroSlideshow.addEventListener("touchend", (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) < 45) return;
    showHeroSlide(heroSlideIndex + (distance < 0 ? 1 : -1));
    startHeroSlideshow();
  }, { passive: true });

  heroSlideshow.addEventListener("mouseenter", stopHeroSlideshow);
  heroSlideshow.addEventListener("mouseleave", startHeroSlideshow);
  heroSlideshow.addEventListener("focusin", stopHeroSlideshow);
  heroSlideshow.addEventListener("focusout", (event) => {
    if (!heroSlideshow.contains(event.relatedTarget)) startHeroSlideshow();
  });
  prefersReducedMotion.addEventListener("change", startHeroSlideshow);

  showHeroSlide(0);
  startHeroSlideshow();
}

/* First-visit guide content and controls */
const visitSteps = [
  {
    kicker: "A little time to settle in",
    title: "A warm hello.",
    description:
      "We’ll get to know you, hear what matters, and make space for any questions or concerns.",
    detail:
      "You can tell us if you’re feeling nervous or would like us to explain each step.",
    symbol: "✳",
  },
  {
    kicker: "A closer look, at your pace",
    title: "An examination.",
    description:
      "Your dentist checks your teeth, gums, and bite, and may take x-rays or photos to understand your oral health.",
    detail:
      "We’ll talk you through what we’re checking and answer questions along the way.",
    symbol: "◌",
  },
  {
    kicker: "Gentle, explained care",
    title: "A cleaning, if it’s right for you.",
    description:
      "If a cleaning is part of your visit, your hygienist will explain what they’re doing and check in as they go.",
    detail: "Your care can be adjusted to your needs and comfort.",
    symbol: "✧",
  },
  {
    kicker: "No surprises, just clear next steps",
    title: "A plan made together.",
    description:
      "Your dentist shares what they found, answers your questions, and talks through possible next steps.",
    detail:
      "You’ll have time to consider your options before deciding what feels right.",
    symbol: "◇",
  },
];

const guideTabs = Array.from(document.querySelectorAll(".guide-tab"));
const guidePanel = document.getElementById("guidePanel");
const guideCounter = document.getElementById("guideCounter");
const guideProgress = document.getElementById("guideProgress");
const guideKicker = document.getElementById("guideKicker");
const guideTitle = document.getElementById("guideTitle");
const guideDescription = document.getElementById("guideDescription");
const guideDetail = document.getElementById("guideDetail");
const guideSymbol = document.querySelector("#guideSymbol i");
const guideBack = document.getElementById("guideBack");
const guideNext = document.getElementById("guideNext");
let activeStep = 0;

function showVisitStep(index, moveFocus = false) {
  activeStep = Math.max(0, Math.min(index, visitSteps.length - 1));
  const step = visitSteps[activeStep];
  guideTabs.forEach((tab, tabIndex) => {
    const selected = tabIndex === activeStep;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  guidePanel.setAttribute("aria-labelledby", `stepTab${activeStep}`);
  guideCounter.innerHTML = `${String(activeStep + 1).padStart(2, "0")} <i>/</i> 04`;
  guideProgress.style.width = `${((activeStep + 1) / visitSteps.length) * 100}%`;
  guideKicker.textContent = step.kicker;
  guideTitle.textContent = step.title;
  guideDescription.textContent = step.description;
  guideDetail.textContent = step.detail;
  guideSymbol.textContent = step.symbol;
  guideBack.disabled = activeStep === 0;
  guideNext.disabled = activeStep === visitSteps.length - 1;
  if (moveFocus) guideTabs[activeStep].focus();
}

guideTabs.forEach((tab) => {
  tab.addEventListener("click", () => showVisitStep(Number(tab.dataset.step)));
  tab.addEventListener("keydown", (event) => {
    let targetIndex = activeStep;
    if (event.key === "ArrowRight")
      targetIndex = (activeStep + 1) % guideTabs.length;
    else if (event.key === "ArrowLeft")
      targetIndex = (activeStep - 1 + guideTabs.length) % guideTabs.length;
    else if (event.key === "Home") targetIndex = 0;
    else if (event.key === "End") targetIndex = guideTabs.length - 1;
    else return;
    event.preventDefault();
    showVisitStep(targetIndex, true);
  });
});

guideBack.addEventListener("click", () => showVisitStep(activeStep - 1));
guideNext.addEventListener("click", () => showVisitStep(activeStep + 1));

/* Back-to-top visibility and action */
const backToTop = document.getElementById("backToTop");
let scrollUpdateQueued = false;

function updateBackToTop() {
  backToTop.classList.toggle("is-visible", window.scrollY > 520);
  scrollUpdateQueued = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (scrollUpdateQueued) return;
    scrollUpdateQueued = true;
    window.requestAnimationFrame(updateBackToTop);
  },
  { passive: true },
);

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
});

/* Chat assistant content and responses */
const bookingUrl =
  "https://www.patientviewer.com/WebSched/25_4_43/GWT/WebSched/WebSched.html?V=32355F345F3433&I=31302E31302E312E323235&P=3530303038&R=3130303030&S=3130303030&T=3930303030&N=3433353431&K=3133313839&C=6411&UP=1&CID=30&RSC=406";
const directionsUrl =
  "https://www.google.com/maps/search/?api=1&query=1625+210th+Ave+Suite+104+Calgary+AB+T2X+4K8";
const chatAnswers = {
  book: {
    text: "You can book through the clinic’s secure online scheduler, or call (587) 625-9222 and speak with the team.",
    linkText: "Book an Appointment",
    href: bookingUrl,
  },
  first: {
    text: "The clinic asks new patients to allow about two hours for an initial oral evaluation. Your visit may include an examination, x-rays or photos, and a conversation about your goals.",
    linkText: "Preview the first-visit guide",
    href: "#first-visit",
  },
  hours: {
    text: "The clinic is open Monday to Thursday, 7:00 am to 9:00 pm; Friday, 7:00 am to 3:00 pm; and Saturday, 8:00 am to 4:00 pm. It is closed Sunday. Address: 1625 210th Ave., Suite 104, Calgary, AB T2X 4K8.",
    linkText: "Get directions",
    href: directionsUrl,
  },
  fees: {
    text: "Legacy says it follows the Alberta Dental Association Fee Guide, provides estimates, and offers direct billing. Your insurer determines your plan coverage and any remaining balance.",
    linkText: "Fee guide information",
    href: "https://legacydentalcare.ca/fee-guide/",
  },
  services: {
    text: "The clinic offers family and children’s care, preventive and cosmetic dentistry, restorations, implants, and emergency dentistry. A dentist can talk with you about the right care for your needs.",
    linkText: "Explore services",
    href: "https://legacydentalcare.ca/services-procedures/",
  },
  urgent: {
    text: "For tooth pain, a broken tooth, or damaged dental work, please call the clinic promptly at (587) 625-9222. I can’t assess symptoms or provide emergency care. For life-threatening symptoms, call 911.",
    linkText: "Call the clinic",
    href: "tel:+15876259222",
  },
};

const chatLauncher = document.getElementById("chatLauncher");
const chatPanel = document.getElementById("chatPanel");
const chatClose = document.getElementById("chatClose");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

function openChat() {
  chatPanel.hidden = false;
  chatLauncher.setAttribute("aria-expanded", "true");
  chatInput.focus();
}

function closeChat() {
  if (chatPanel.hidden) return;
  chatPanel.hidden = true;
  chatLauncher.setAttribute("aria-expanded", "false");
  chatLauncher.focus();
}

function toggleChat() {
  if (chatPanel.hidden) openChat();
  else closeChat();
}

function addChatMessage(text, sender = "assistant") {
  const message = document.createElement("div");
  message.className =
    sender === "user" ? "chat-message is-user" : "chat-message";
  message.textContent = text;
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addChatLink(label, href) {
  const message = document.createElement("div");
  message.className = "chat-message";
  const link = document.createElement("a");
  link.href = href;
  link.textContent = `${label} ↗`;
  if (/^https:\/\//.test(href)) {
    link.target = "_blank";
    link.rel = "noopener";
  } else if (href.startsWith("#")) {
    link.addEventListener("click", closeChat);
  }
  message.append(link);
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function answerTopic(topic) {
  const answer = chatAnswers[topic];
  if (!answer) return;
  addChatMessage(answer.text);
  addChatLink(answer.linkText, answer.href);
}

function detectChatTopic(value) {
  const text = value.toLowerCase();
  if (/emergency|urgent|toothache|pain|broken tooth|swelling/.test(text))
    return "urgent";
  if (/hour|open|close|address|where|location|parking|direction/.test(text))
    return "hours";
  if (
    /first visit|new patient|forms|first appointment|nervous|anxious/.test(text)
  )
    return "first";
  if (/fee|cost|price|insurance|billing|coverage|estimate/.test(text))
    return "fees";
  if (
    /service|invisalign|implant|root canal|children|kid|cleaning|whitening|crown|veneer/.test(
      text,
    )
  )
    return "services";
  if (/book|appointment|schedule/.test(text)) return "book";
  return null;
}

chatLauncher.addEventListener("click", toggleChat);
chatClose.addEventListener("click", closeChat);

chatMessages.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-topic]");
  if (!button) return;
  addChatMessage(button.textContent, "user");
  answerTopic(button.dataset.topic);
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (!question) return;
  addChatMessage(question, "user");
  chatInput.value = "";
  const topic = detectChatTopic(question);
  if (topic) {
    answerTopic(topic);
  } else {
    addChatMessage(
      "I can help with appointments, first visits, clinic hours, fees, or services. For a personal dental concern, please call the clinic at (587) 625-9222.",
    );
  }
});

/* Shared page keyboard and footer details */
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeChat();
    closeNavigation();
  }
});

document.getElementById("currentYear").textContent = String(
  new Date().getFullYear(),
);
updateBackToTop();
