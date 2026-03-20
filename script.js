(() => {
  "use strict";

  // Small helper
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // -----------------------------
  // Background floating hearts/stars
  // -----------------------------
  const bgLayer = $("#bgLayer");
  const BG_ENTITIES = 26;

  function spawnBackground() {
    if (!bgLayer) return;
    bgLayer.innerHTML = "";

    const rand = (min, max) => Math.random() * (max - min) + min;
    for (let i = 0; i < BG_ENTITIES; i++) {
      const el = document.createElement("div");
      const isStar = Math.random() > 0.55;
      el.className = `bg-entity${isStar ? " star" : ""}`;

      // Randomize placement and animation
      const x = rand(0, 100);
      const y = rand(60, 110);
      const size = rand(14, 28);
      const dur = rand(9, 16);
      const drift = rand(-120, 120);
      const op = rand(0.25, 0.75);

      el.style.setProperty("--x", `${x}%`);
      el.style.setProperty("--y", `${y}%`);
      el.style.setProperty("--size", `${size}px`);
      el.style.setProperty("--dur", `${dur}s`);
      el.style.setProperty("--drift", `${drift}px`);
      el.style.setProperty("--op", `${op}`);

      // Emoji choice
      el.textContent = isStar ? "✦" : Math.random() > 0.6 ? "❤" : "💗";
      el.setAttribute("aria-hidden", "true");
      bgLayer.appendChild(el);
    }
  }

  // -----------------------------
  // Modal helper
  // -----------------------------
  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  // Generic close handler for elements with [data-close="true"]
  document.addEventListener("click", (e) => {
    const btn = e.target?.closest?.("[data-close='true']");
    if (!btn) return;
    const modal = btn.closest(".modal");
    closeModal(modal);
  });

  // Esc closes any open modal
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    $$(".modal.is-open").forEach((m) => closeModal(m));
  });

  // -----------------------------
  // Photo gallery (easy to edit)
  // -----------------------------
  // Replace: file names inside "phothos/".
  // If a file doesn't exist, we fallback to an online placeholder.
  const GALLERY_DATA = [
    { src: "phothos/photo1.jpg", alt: "Our memory 1", seed: "love-1" },
    { src: "phothos/photo2.jpg", alt: "Our memory 2", seed: "love-2" },
    { src: "phothos/photo3.jpg", alt: "Our memory 3", seed: "love-3" },
    { src: "phothos/photo4.jpg", alt: "Our memory 4", seed: "love-4" },
    { src: "phothos/photo5.jpg", alt: "Our memory 5", seed: "love-5" },
    { src: "phothos/photo6.jpg", alt: "Our memory 6", seed: "love-6" },
    { src: "phothos/photo7.jpg", alt: "Our memory 7", seed: "love-7" },
    { src: "phothos/photo8.jpg", alt: "Our memory 8", seed: "love-8" },
  ];

  const galleryGrid = $("#galleryGrid");

  function renderGallery() {
    if (!galleryGrid) return;
    galleryGrid.innerHTML = "";

    GALLERY_DATA.forEach((item, index) => {
      const fallback = `https://picsum.photos/seed/${encodeURIComponent(item.seed)}/900/650`;

      const li = document.createElement("div");
      li.className = "gallery-item";
      li.setAttribute("role", "listitem");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-btn";
      btn.setAttribute("data-index", String(index));
      btn.setAttribute("aria-label", `Open image: ${item.alt}`);

      const img = document.createElement("img");
      img.className = "gallery-img";
      img.alt = item.alt;
      img.loading = "lazy";
      img.src = item.src;
      img.onerror = () => {
        img.onerror = null;
        img.src = fallback;
      };

      const cap = document.createElement("div");
      cap.className = "gallery-caption";
      cap.textContent = item.alt;

      btn.appendChild(img);
      li.appendChild(btn);
      li.appendChild(cap);

      galleryGrid.appendChild(li);
    });
  }

  // Gallery lightbox
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxPrev = $(".lightbox-prev", lightbox);
  const lightboxNext = $(".lightbox-next", lightbox);

  let lightboxIndex = 0;
  function getLightboxSrcByIndex(index) {
    const item = GALLERY_DATA[index];
    if (!item) return "";
    // Use local src first; if it fails, browser will still show broken.
    // We can still provide fallback via onerror by setting a data attribute.
    return item.src;
  }

  function showLightbox(index) {
    lightboxIndex = index;
    const item = GALLERY_DATA[index];
    if (!item) return;

    const fallback = `https://picsum.photos/seed/${encodeURIComponent(item.seed)}/1200/800`;
    lightboxImg.onerror = () => {
      lightboxImg.onerror = null;
      lightboxImg.src = fallback;
    };
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    openModal(lightbox);
  }

  if (galleryGrid && lightbox) {
    galleryGrid.addEventListener("click", (e) => {
      const btn = e.target?.closest?.("button[data-index]");
      if (!btn) return;
      const index = Number(btn.getAttribute("data-index"));
      if (Number.isFinite(index)) showLightbox(index);
    });

    const step = (dir) => {
      const nextIndex = (lightboxIndex + dir + GALLERY_DATA.length) % GALLERY_DATA.length;
      showLightbox(nextIndex);
    };

    lightboxPrev?.addEventListener("click", () => step(-1));
    lightboxNext?.addEventListener("click", () => step(1));
  }

  // -----------------------------
  // Video section: local upload + YouTube embed
  // -----------------------------
  const localVideo = $("#localVideo");
  const videoUpload = $("#videoUpload");

  let currentLocalVideoUrl = null;
  videoUpload?.addEventListener("change", () => {
    const file = videoUpload.files?.[0];
    if (!file || !localVideo) return;

    if (currentLocalVideoUrl) URL.revokeObjectURL(currentLocalVideoUrl);
    currentLocalVideoUrl = URL.createObjectURL(file);
    localVideo.src = currentLocalVideoUrl;
    localVideo.load();
    localVideo.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  const youtubeFrame = $("#youtubeFrame");
  const youtubeUrlInput = $("#youtubeUrlInput");
  const loadYoutubeBtn = $("#loadYoutubeBtn");

  // Default YouTube embed (edit if you want)
  const DEFAULT_YT_ID = "dQw4w9WgXcQ";

  function extractYouTubeId(url) {
    if (!url) return null;
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtu.be")) {
        return u.pathname.replace("/", "") || null;
      }
      if (u.hostname.includes("youtube.com")) {
        const v = u.searchParams.get("v");
        if (v) return v;
        const parts = u.pathname.split("/").filter(Boolean);
        // /embed/VIDEO_ID or /shorts/VIDEO_ID
        const embedIndex = parts.indexOf("embed");
        if (embedIndex !== -1 && parts[embedIndex + 1]) return parts[embedIndex + 1];
        const shortsIndex = parts.indexOf("shorts");
        if (shortsIndex !== -1 && parts[shortsIndex + 1]) return parts[shortsIndex + 1];
      }
    } catch {
      // Fallback: try regex
    }

    const m = String(url).match(
      /(?:v=|youtu\.be\/|\/embed\/|\/shorts\/)([a-zA-Z0-9_-]{6,})/
    );
    return m?.[1] ?? null;
  }

  function setYoutubeById(id) {
    if (!youtubeFrame || !id) return;
    youtubeFrame.src = `https://www.youtube.com/embed/${encodeURIComponent(
      id
    )}?rel=0&modestbranding=1`;
  }

  // Initialize default embed
  setYoutubeById(DEFAULT_YT_ID);
  loadYoutubeBtn?.addEventListener("click", () => {
    const id = extractYouTubeId(youtubeUrlInput?.value?.trim());
    if (!id) {
      alert("Please paste a valid YouTube URL (like https://www.youtube.com/watch?v=VIDEO_ID).");
      return;
    }
    setYoutubeById(id);
  });

  // -----------------------------
  // "Open When" letters (expand/collapse)
  // -----------------------------
  $$(".letter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const card = targetId ? document.getElementById(targetId) : null;
      if (!card) return;

      const isHidden = card.hasAttribute("hidden");
      // Close others (so it feels like "open this one")
      $$(".letter-card").forEach((other) => {
        if (other !== card) other.setAttribute("hidden", "");
      });

      if (isHidden) {
        card.removeAttribute("hidden");
        card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        card.setAttribute("hidden", "");
      }
    });
  });

  // -----------------------------
  // Secret video reveal
  // -----------------------------
  const secretVideo = $("#secretVideo");
  const unlockBtn = $("#unlockBtn");
  const secretOverlay = $("#secretOverlay");

  unlockBtn?.addEventListener("click", async () => {
    if (!secretVideo) return;
    secretVideo.classList.remove("blurred");
    secretOverlay?.classList.add("hidden");

    try {
      // Unmute if the user prefers? Start muted to avoid autoplay issues.
      secretVideo.muted = false;
      await secretVideo.play();
    } catch {
      // Autoplay may be blocked; user can press play after unlock.
    }
  });

  // -----------------------------
  // Quiz
  // -----------------------------
  const QUIZ_DATA = [
    {
      question: "When did we first meet?",
      options: ["In spring 🌸", "In summer ☀️", "At the start of our story ✨", "I don’t remember"],
      correctIndex: 2,
    },
    {
      question: "What do you love most about me?",
      options: ["My smile 😊", "My kindness 🫶", "Everything about us 💖", "Random guess"],
      correctIndex: 2,
    },
    {
      question: "When we have a fight…",
      options: ["We stay mad forever", "We don’t talk", "We come back stronger ❤️", "We ignore it"],
      correctIndex: 2,
    },
    {
      question: "Your favorite feeling with me is…",
      options: ["Safe and loved 🥰", "Bored 😕", "Lonely 😢", "Uncertain 😣"],
      correctIndex: 0,
    },
    {
      question: "How well do you know our love?",
      options: ["So-so", "Very well 😘", "No idea", "Only sometimes"],
      correctIndex: 1,
    },
  ];

  const quizQuestionsEl = $("#quizQuestions");
  const quizFeedbackEl = $("#quizFeedback");
  const quizProgressEl = $("#quizProgress");
  const quizResetBtn = $("#quizResetBtn");

  let quizIndex = 0;
  let quizLocked = false;

  function setQuizProgress() {
    if (!quizProgressEl) return;
    quizProgressEl.textContent = `Question ${quizIndex + 1} of ${QUIZ_DATA.length}`;
  }

  function renderQuizQuestion() {
    if (!quizQuestionsEl) return;
    quizLocked = false;
    quizFeedbackEl.textContent = "";
    quizFeedbackEl.className = "quiz-feedback";

    const q = QUIZ_DATA[quizIndex];
    setQuizProgress();

    const wrap = document.createElement("div");
    wrap.className = "quiz-question";

    const h3 = document.createElement("h3");
    h3.textContent = q.question;

    const optionsWrap = document.createElement("div");
    optionsWrap.className = "options";

    q.options.forEach((opt, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "option-btn";
      b.textContent = opt;
      b.addEventListener("click", () => {
        if (quizLocked) return;
        quizLocked = true;
        const isCorrect = idx === q.correctIndex;

        if (isCorrect) {
          quizFeedbackEl.classList.add("correct");
          quizFeedbackEl.textContent = "Correct ❤️ You know our love so well 😘";
          launchConfetti(quizQuestionsEl);

          // Move to next question
          setTimeout(() => {
            quizIndex++;
            if (quizIndex >= QUIZ_DATA.length) {
              quizQuestionsEl.innerHTML = `<div class="quiz-question">
                <h3>Finished! ❤️</h3>
                <p class="hint" style="margin-top:0">You passed the love quiz. Now say “I love you” back 😘</p>
              </div>`;
              quizFeedbackEl.textContent = "You are amazing 💖";
              return;
            }
            renderQuizQuestion();
          }, 900);
        } else {
          quizFeedbackEl.classList.add("wrong");
          quizFeedbackEl.textContent =
            "😢😭 Aww wrong answer 💔 but I still love you forever ❤️";

          const card = quizQuestionsEl.closest(".quiz-card");
          if (card) {
            card.classList.remove("is-wrong");
            // Force reflow so animation restarts
            void card.offsetWidth;
            card.classList.add("is-wrong");
            setTimeout(() => card.classList.remove("is-wrong"), 430);
          }

          // Allow try again (unlock after a short moment)
          setTimeout(() => {
            quizLocked = false;
          }, 450);
        }
      });

      optionsWrap.appendChild(b);
    });

    wrap.appendChild(h3);
    wrap.appendChild(optionsWrap);
    quizQuestionsEl.innerHTML = "";
    quizQuestionsEl.appendChild(wrap);
  }

  function launchConfetti(containerEl) {
    const card = quizQuestionsEl.closest(".quiz-card");
    const host = card || containerEl;
    if (!host) return;

    const existing = $(".confetti-layer", host);
    existing?.remove();

    const layer = document.createElement("div");
    layer.className = "confetti-layer";
    host.appendChild(layer);

    const colors = ["#ff2e6e", "#ff4d7d", "#ff7aa6", "#ff2a2a", "#ffffff", "#ffd1e2"];
    const pieces = 85;
    const rect = host.getBoundingClientRect();

    const rand = (min, max) => Math.random() * (max - min) + min;

    for (let i = 0; i < pieces; i++) {
      const p = document.createElement("div");
      p.className = "confetti-piece";
      p.style.background = colors[Math.floor(Math.random() * colors.length)];

      const sx = rand(rect.width * 0.25, rect.width * 0.75);
      const sy = rand(rect.height * 0.15, rect.height * 0.35);
      const tx = rand(-rect.width * 0.25, rect.width * 0.25);
      const ty = rand(rect.height * 0.55, rect.height * 0.95);
      const rot = rand(-260, 260);

      p.style.left = `${sx}px`;
      p.style.top = `${sy}px`;
      p.style.setProperty("--sx", `${0}px`);
      p.style.setProperty("--sy", `${0}px`);
      p.style.setProperty("--tx", `${tx}px`);
      p.style.setProperty("--ty", `${ty}px`);
      p.style.setProperty("--rot", `${rot}deg`);

      // Small random rotation + shape variation
      p.style.width = `${rand(7, 12)}px`;
      p.style.height = `${rand(10, 18)}px`;

      layer.appendChild(p);
    }

    setTimeout(() => layer.remove(), 1000);
  }

  quizResetBtn?.addEventListener("click", () => {
    quizIndex = 0;
    renderQuizQuestion();
  });

  renderQuizQuestion();

  // -----------------------------
  // Mini Game: Find the Heart 💖
  // -----------------------------
  const heartGameGrid = $("#heartGameGrid");
  const heartGameResult = $("#heartGameResult");
  const heartGameReset = $("#heartGameReset");

  let correctHeartIndex = 0;
  let gameLocked = false;

  function renderHeartGame() {
    if (!heartGameGrid) return;
    heartGameGrid.innerHTML = "";
    heartGameResult.textContent = "";
    gameLocked = false;

    const total = 9;
    correctHeartIndex = Math.floor(Math.random() * total);

    for (let i = 0; i < total; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "heart-btn";
      btn.setAttribute("data-idx", String(i));

      // Most hearts are similar; the "correct" one can be slightly different visually
      btn.textContent = Math.random() > 0.55 ? "💖" : "❤";

      btn.addEventListener("click", () => {
        if (gameLocked) return;
        gameLocked = true;

        if (i === correctHeartIndex) {
          heartGameResult.textContent = "You found my heart ❤️";
          $$(".heart-btn", heartGameGrid).forEach((b) => (b.disabled = true));
          // Optional: a tiny pulse animation
          heartGameGrid.animate(
            [{ transform: "scale(1)" }, { transform: "scale(1.03)" }, { transform: "scale(1)" }],
            { duration: 350, easing: "ease-out" }
          );
        } else {
          heartGameResult.textContent = "Try again 😜";
          // Shake the grid quickly
          heartGameGrid.animate(
            [
              { transform: "translateX(0)" },
              { transform: "translateX(-8px)" },
              { transform: "translateX(8px)" },
              { transform: "translateX(-4px)" },
              { transform: "translateX(4px)" },
              { transform: "translateX(0)" },
            ],
            { duration: 280, easing: "ease-out" }
          );
          gameLocked = false;
        }
      });

      heartGameGrid.appendChild(btn);
    }
  }

  heartGameReset?.addEventListener("click", renderHeartGame);
  renderHeartGame();

  // -----------------------------
  // Timeline intersection animations
  // -----------------------------
  const timelineItems = $$(".timeline-item");
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((ent) => {
          if (ent.isIntersecting) ent.target.classList.add("is-visible");
        });
      },
      { threshold: 0.18 }
    );
    timelineItems.forEach((it) => obs.observe(it));
  } else {
    timelineItems.forEach((it) => it.classList.add("is-visible"));
  }

  // -----------------------------
  // Voice message controls
  // -----------------------------
  const voiceAudio = $("#voiceAudio");
  const listenBtn = $("#listenBtn");
  listenBtn?.addEventListener("click", async () => {
    if (!voiceAudio) return;
    try {
      if (voiceAudio.paused) {
        await voiceAudio.play();
      } else {
        voiceAudio.pause();
      }
    } catch {
      // Ignore autoplay restrictions.
    }
  });

  // -----------------------------
  // Surprise button modal
  // -----------------------------
  const surpriseBtn = $("#surpriseBtn");
  const surpriseModal = $("#surpriseModal");
  const surpriseModalBody = $("#surpriseModalBody");
  surpriseBtn?.addEventListener("click", () => {
    if (!surpriseModal || !surpriseModalBody) return;
    surpriseModalBody.textContent = "Happy Birthday my love ❤️ You are my forever 💖";
    openModal(surpriseModal);
  });

  // -----------------------------
  // Fake Proposal buttons
  // -----------------------------
  const proposalNo = $("#proposalNo");
  const proposalYes = $("#proposalYes");
  const proposalAlways = $("#proposalAlways");
  const proposalResult = $("#proposalResult");

  function setProposalResult(text) {
    if (!proposalResult) return;
    proposalResult.textContent = text;
  }

  proposalYes?.addEventListener("click", () => {
    setProposalResult("YES! I will stay forever with you 💖");
  });

  proposalAlways?.addEventListener("click", () => {
    setProposalResult("ALWAYS 💍 because you are my home 💖");
  });

  proposalNo?.addEventListener("click", () => {
    // Required behavior:
    // - Shake button
    // - Show "Wrong answer 😜"
    if (proposalNo) {
      proposalNo.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-8px)" },
          { transform: "translateX(8px)" },
          { transform: "translateX(-5px)" },
          { transform: "translateX(5px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 320, easing: "ease-in-out" }
      );
    }
    setProposalResult("Wrong answer 😜");
  });

  // -----------------------------
  // Easter eggs: random clickable hearts + toast messages
  // -----------------------------
  const easterLayer = $("#easterEggLayer");
  const toast = $("#toast");

  const LOVE_MESSAGES = [
    "You make my heart feel safe 💖",
    "Even on bad days, I choose you ❤️",
    "Your smile is my favorite place to be ✨",
    "I love you more than yesterday 😘",
    "We belong together, always 💕",
    "You’re my favorite story 📖",
    "If love had a sound, it would be your name ❤️",
    "Hold on—good things are coming with you 💫",
    "You’re my forever and always 💍",
    "I’m proud of you. Always. 🫶",
  ];

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function renderEasterEggs() {
    if (!easterLayer) return;
    easterLayer.innerHTML = "";

    const stage = $("#easter");
    const stageRect = stage?.getBoundingClientRect();
    const maxW = stageRect?.width ?? window.innerWidth;
    const maxH = 160; // approximate; we’ll clamp positions in CSS too

    const count = 10;
    const rand = (min, max) => Math.random() * (max - min) + min;

    for (let i = 0; i < count; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "easter-heart";
      b.textContent = Math.random() > 0.5 ? "♥" : "💘";

      const leftPct = rand(8, 92);
      const topPct = rand(14, 78);
      const size = rand(14, 22);
      const rotate = rand(-20, 20);

      b.style.left = `${leftPct}%`;
      b.style.top = `${topPct}%`;
      b.style.transform = `translate(-50%, -50%) rotate(${rotate}deg)`;
      b.style.fontSize = `${size}px`;

      b.addEventListener("click", () => {
        const msg = LOVE_MESSAGES[Math.floor(Math.random() * LOVE_MESSAGES.length)];
        showToast(msg);
      });

      easterLayer.appendChild(b);
    }
  }

  renderEasterEggs();

  // -----------------------------
  // Background music (mute/unmute + play/pause)
  // -----------------------------
  const bgMusic = $("#bgMusic");
  const musicToggle = $("#musicToggle");

  let musicTried = false;

  function setMusicToggle(isPlaying) {
    if (!musicToggle) return;
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.textContent = isPlaying ? "🔊" : "🔈";
  }

  async function tryPlayMusic() {
    if (!bgMusic || !musicToggle) return;
    if (musicTried) return;
    musicTried = true;

    // Some browsers require user interaction. We call play on first interaction later too.
    try {
      bgMusic.muted = false;
      await bgMusic.play();
      setMusicToggle(true);
    } catch {
      setMusicToggle(false);
    }
  }

  bgMusic?.addEventListener("play", () => setMusicToggle(true));
  bgMusic?.addEventListener("pause", () => setMusicToggle(false));

  musicToggle?.addEventListener("click", async () => {
    if (!bgMusic) return;
    try {
      if (bgMusic.paused) {
        bgMusic.muted = false;
        await bgMusic.play();
      } else {
        bgMusic.muted = true;
        bgMusic.pause();
      }
    } catch {
      // Ignore
    }
  });

  // Best-effort autoplay on load (mobile browsers may still block it).
  document.addEventListener("DOMContentLoaded", () => {
    tryPlayMusic();
  });

  // Attempt background music after a user gesture to satisfy autoplay rules.
  document.addEventListener(
    "pointerdown",
    () => {
      if (!musicTried) tryPlayMusic();
    },
    { once: true }
  );

  // -----------------------------
  // Init
  // -----------------------------
  renderGallery();
  spawnBackground();
  window.addEventListener("resize", () => {
    // Keep background pleasant, not heavy: respawn on resize with debounce.
    // Simple debounce using timeout.
    clearTimeout(spawnBackground._t);
    spawnBackground._t = setTimeout(spawnBackground, 180);
  });
})();

