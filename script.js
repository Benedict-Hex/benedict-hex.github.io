(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const THEME_KEY = "portfolio_theme_final";
  const themeToggle = $("#theme-toggle");
  const root = document.documentElement;

  if (localStorage.getItem(THEME_KEY) === "light") {
    root.classList.add("light");
    themeToggle?.setAttribute("aria-pressed", "true");
  } 
  else {
    root.classList.remove("light");                
    themeToggle?.setAttribute("aria-pressed", "false");
  }
  themeToggle?.addEventListener("click", () => {
    const isLight = root.classList.toggle("light");
    localStorage.setItem(THEME_KEY, isLight ? "light" : "dark");
    themeToggle.setAttribute("aria-pressed", isLight ? "true" : "false");
    const icon = document.getElementById("theme-icon");
    if (isLight) {
      icon.innerHTML =
        '<path fill="currentColor" d="M6.76 4.84l-1.8-1.79L4.22 4.78 6.76 4.84zM1 13h3v-2H1v2zm10 9h2v-3h-2v3zm7.78-17.38l-1.41-1.41-1.79 1.8 1.41 1.4 1.79-1.79zM17 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"/>';
    } else {
      icon.innerHTML =
        '<path fill="currentColor" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
  });

  try {
    window.scrollTo(0, 0);
  } catch (e) {
    /* noop */
  }

  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  const INTRO_KEY = "portfolio_intro_done_final_v1";
  const introPhoto = $("#introPhoto");
  const introContent = $(".intro-content");

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function runIntroOnce() {
    const done = localStorage.getItem(INTRO_KEY) === "true";
    if (done) {
      if (introPhoto)
        introPhoto.style.transform = "translateX(-36px) scale(0.66)";
      if (introContent) introContent.classList.add("visible");
      startRoleLoop();
      startBrief(true);
      return;
    }

    await sleep(220);
    if (introPhoto) {
      introPhoto.style.transition = "transform .85s cubic-bezier(.2,.9,.2,1)";
      introPhoto.style.transform = "translateX(-36px) scale(0.66)";
    }
    await sleep(420);
    if (introContent) introContent.classList.add("visible");
    await sleep(240);
    startRoleLoop();
    await startBrief(false);
    localStorage.setItem(INTRO_KEY, "true");
  }

  function type(el, text, speed = 45) {
    return new Promise(async (res) => {
      if (!el) return res();
      el.textContent = "";
      for (let i = 0; i < text.length; i++) {
        el.textContent += text[i];
        await sleep(speed);
      }
      res();
    });
  }
  function del(el, speed = 25) {
    return new Promise(async (res) => {
      if (!el) return res();
      const t = el.textContent || "";
      for (let i = t.length; i >= 0; i--) {
        el.textContent = t.slice(0, i);
        await sleep(speed);
      }
      res();
    });
  }

  const roles = ["Data Analyst", "Web Developer"];
  let roleIdx = 0;
  let roleLoopActive = false;
  const roleEl = $("#roleText");

  async function startRoleLoop() {
    if (!roleEl || roleLoopActive) return;
    roleLoopActive = true;
    while (roleLoopActive) {
      const txt = roles[roleIdx];
      await type(roleEl, txt, 65);
      await sleep(900);
      await del(roleEl, 28);
      roleIdx = (roleIdx + 1) % roles.length;
      await sleep(250);
    }
  }

  const briefEl = $("#briefText");
  async function startBrief(skip = false) {
    const text =
      "A results-driven Computer Science student with growing expertise in web technologies, committed to leveraging innovation and technical precision to solve real world problems.";
    if (!briefEl) return;
    if (skip) {
      briefEl.textContent = text;
      return;
    }
    await type(briefEl, text, 28);
  }

  /* ---------- IntersectionObserver: reveal every time ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.classList.add("visible");
          // section titles: add active class for underline animation
          if (el.classList && el.classList.contains("section-title"))
            el.classList.add("active");

          // skills animation
          if (el.id === "skillsCard" || (el.closest && el.closest("#skills"))) {
            animateSkillBars();
          }
        } else {
          // remove so animation can replay next time
          el.classList.remove("visible");
          if (el.classList && el.classList.contains("section-title"))
            el.classList.remove("active");
          if (el.id === "skillsCard" || (el.closest && el.closest("#skills"))) {
            resetSkillBars();
          }
        }
      });
    },
    { threshold: 0.2 }
  );

  // observe elements (columns + skills card + section titles)
  [
    "#aboutPicCol",
    "#aboutTextCol",
    "#skillsPicCol",
    "#skillsCol",
    "#skillsCard",
  ].forEach((sel) => {
    const n = document.querySelector(sel);
    if (n) io.observe(n);
  });
  // observe all section titles for underline replay
  $$(".section-title").forEach((t) => io.observe(t));

  function animateSkillBars() {
    $$(".skill-fill").forEach((el) => {
      const pct = Math.max(
        0,
        Math.min(100, parseInt(el.dataset.percent || "0", 10))
      );
      el.style.width = pct + "%";
      el.setAttribute("aria-valuenow", String(pct));
    });
  }
  function resetSkillBars() {
    $$(".skill-fill").forEach((el) => {
      el.style.width = "0%";
      el.setAttribute("aria-valuenow", "0");
    });
  }

  const contactForm = $("#contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(contactForm);
      const get = (k) => (fd.get(k) || "").toString().trim();

      
      const first = get("firstName");
      const last = get("lastName");
      const email = get("email");
      const message = get("message");
      
      if (!message) return alert("Please write a message");

        const phone = "2349168228783";
        const payload = encodeURIComponent(
          `${first} ${last} (${email}):\n\n${message}`
        );
        window.open(`https://wa.me/${phone}?text=${payload}`, "_blank");

        contactForm.reset();
        alert("Message sent")
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    // respect reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (introPhoto)
        introPhoto.style.transform = "translateX(-36px) scale(0.66)";
      if (introContent) introContent.classList.add("visible");
      startRoleLoop();
      startBrief(true);
      animateSkillBars();
    } else {
      runIntroOnce();
    }

    // if skills already in viewport, animate
    const skillsCard = $("#skillsCard");
    if (skillsCard) {
      const rect = skillsCard.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) animateSkillBars();
    }
  });
})();