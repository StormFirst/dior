(() => {
  /* =========================================================
     CONFIG — Shu yerdan sana va suratlarni oson o'zgartirish mumkin
     ========================================================= */
  const CONFIG = {
    weddingDateISO: "2026-12-23T18:00:00+05:00",
    calendar: {
      year: 2026,
      monthIndex: 11, // 0-indexed: 11 = Dekabr
      highlightDay: 23,
    },
    photos: [
      {
        src: "assets/photos/photo-3.jpg",
        alt: "Juftlik surati 1",
        position: "50% 32%",
      },
      {
        src: "assets/photos/photo-2.jpg",
        alt: "Juftlik surati 2",
        position: "48% 24%",
      },
      {
        src: "assets/photos/photo-1.jpg",
        alt: "Uzuk taqish lahzasi",
        position: "50% 50%",
      },
    ],
  };

  /* =========================================================
     1. DOUBLE-DOOR SPLASH & AUDIO
     ========================================================= */
  const doorOverlay = document.getElementById("door-overlay");
  const doorTrigger = document.getElementById("door-trigger");
  const scrollContainer = document.getElementById("scroll-container");
  const audioEl = document.getElementById("bg-audio");
  const musicBtn = document.getElementById("music-btn");

  let isOpened = false;

  function syncMusicButton(playing) {
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-label", playing ? "Musiqani o'chirish" : "Musiqani yoqish");
  }

  function tryPlayMusic() {
    if (!audioEl) return;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => syncMusicButton(true))
        .catch(() => syncMusicButton(false));
    }
  }

  musicBtn.addEventListener("click", () => {
    if (audioEl.paused) {
      tryPlayMusic();
    } else {
      audioEl.pause();
      syncMusicButton(false);
    }
  });

  doorTrigger.addEventListener("click", () => {
    if (isOpened) return;
    isOpened = true;
    doorOverlay.classList.add("is-opening");
    tryPlayMusic();

    // Start hero reveal right as doors swing wide
    setTimeout(() => {
      scrollContainer.setAttribute("data-reveal-ready", "true");
      const firstSection = scrollContainer.querySelector('[data-inv-section="1"]');
      if (firstSection) firstSection.setAttribute("data-inview", "true");
    }, 520);

    setTimeout(() => {
      doorOverlay.classList.add("is-hidden");
    }, 1050);
  });

  /* =========================================================
     2. FALLING PETALS PARTICLE OVERLAY
     ========================================================= */
  const petalsLayer = document.getElementById("petals-layer");
  const petalConfigs = [
    { left: "10.5%", size: 12, dur: 9.8, delay: -2.1, dx: 26, spin: 120 },
    { left: "21.0%", size: 16, dur: 12.4, delay: -6.4, dx: -28, spin: -150 },
    { left: "31.5%", size: 11, dur: 8.2, delay: -1.3, dx: 22, spin: 110 },
    { left: "42.0%", size: 18, dur: 13.6, delay: -9.2, dx: -34, spin: 160 },
    { left: "52.5%", size: 13, dur: 10.5, delay: -4.5, dx: 30, spin: -135 },
    { left: "63.0%", size: 15, dur: 11.2, delay: -7.8, dx: -20, spin: 145 },
    { left: "73.5%", size: 10.5, dur: 7.4, delay: -3.0, dx: 24, spin: -115 },
    { left: "82.0%", size: 17, dur: 12.9, delay: -5.6, dx: -26, spin: 130 },
    { left: "90.5%", size: 13.5, dur: 9.1, delay: -8.1, dx: -18, spin: -140 },
    { left: "97.2%", size: 14.5, dur: 11.7, delay: -0.9, dx: -32, spin: 125 },
  ];

  const petalSvgMarkup =
    '<svg viewBox="0 0 12 16" fill="none"><path d="M6 0.6C8.8 3.6 11.2 7.2 11.2 10.4C11.2 13.4 8.9 15.4 6 15.4C3.1 15.4 0.8 13.4 0.8 10.4C0.8 7.2 3.2 3.6 6 0.6Z" fill="#8f5f58" fill-opacity="0.82"/></svg>';

  petalConfigs.forEach((p) => {
    const lane = document.createElement("span");
    lane.className = "petal-lane";
    lane.setAttribute("data-particle", "true");
    lane.style.setProperty("--petal-left", p.left);
    lane.style.setProperty("--petal-size", `${p.size}px`);
    lane.style.setProperty("--petal-dur", `${p.dur}s`);
    lane.style.setProperty("--petal-delay", `${p.delay}s`);
    lane.style.setProperty("--petal-dx", `${p.dx}px`);
    lane.style.setProperty("--petal-spin", `${p.spin}deg`);
    lane.style.setProperty("--petal-spin-dur", `${(p.dur * 0.45).toFixed(2)}s`);
    lane.innerHTML = petalSvgMarkup;
    petalsLayer.appendChild(lane);
  });

  /* =========================================================
     3. INTERSECTION OBSERVER (SCROLL REVEAL + OFFSCREEN PAUSE)
     ========================================================= */
  const sections = Array.from(document.querySelectorAll("[data-inv-section]"));

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.setAttribute("data-inview", "true");
          el.setAttribute("data-offscreen", "false");
        } else {
          el.setAttribute("data-offscreen", "true");
        }
      });
    },
    {
      root: scrollContainer,
      threshold: 0.38,
    }
  );

  sections.forEach((sec) => sectionObserver.observe(sec));

  /* =========================================================
     4. INTERACTIVE POLAROID PHOTO STACK (3 PHOTOS)
     ========================================================= */
  const stackEl = document.getElementById("polaroid-stack");
  const dotsEl = document.getElementById("gallery-dots");
  const totalPhotos = CONFIG.photos.length;
  let activePhotoIndex = 0;
  let isAnimatingCard = false;

  const stackTransforms = [
    { x: 0, y: 0, rot: -4 },
    { x: 14, y: 10, rot: 5 },
    { x: -10, y: 16, rot: -2 },
  ];

  const cardEls = CONFIG.photos.map((photo, idx) => {
    const card = document.createElement("div");
    card.className = "polaroid-card";
    card.dataset.index = String(idx);

    const frame = document.createElement("div");
    frame.className = "polaroid-card__frame";

    const img = document.createElement("img");
    img.className = "polaroid-card__img";
    img.src = photo.src;
    img.alt = photo.alt;
    img.style.objectPosition = photo.position || "50% 50%";

    frame.appendChild(img);
    card.appendChild(frame);
    stackEl.appendChild(card);
    return card;
  });

  const dotEls = CONFIG.photos.map((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "gallery-dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `${idx + 1}-surat`);
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      if (idx !== activePhotoIndex && !isAnimatingCard) {
        activePhotoIndex = idx;
        layoutPolaroids();
      }
    });
    dotsEl.appendChild(dot);
    return dot;
  });

  function layoutPolaroids() {
    cardEls.forEach((card, idx) => {
      const order = (idx - activePhotoIndex + totalPhotos) % totalPhotos;
      const pose = stackTransforms[order] || { x: 0, y: 14, rot: 3 };
      const alternateTilt = activePhotoIndex % 2 === 1 && order === 0 ? 4 : pose.rot;
      card.style.zIndex = String(totalPhotos - order);
      card.style.transform = `translate(${pose.x}px, ${pose.y}px) rotate(${alternateTilt}deg)`;
      card.style.opacity = "1";
    });

    dotEls.forEach((dot, idx) => {
      const active = idx === activePhotoIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function advancePolaroid(step = 1) {
    if (isAnimatingCard || totalPhotos <= 1) return;
    isAnimatingCard = true;

    const topCard = cardEls[activePhotoIndex];
    topCard.classList.add("is-leaving");

    setTimeout(() => {
      topCard.classList.remove("is-leaving");
      activePhotoIndex = (activePhotoIndex + step + totalPhotos) % totalPhotos;
      layoutPolaroids();
      isAnimatingCard = false;
    }, 320);
  }

  stackEl.addEventListener("click", () => advancePolaroid(1));

  // Touch swipe support on polaroid stack
  let touchStartX = 0;
  stackEl.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  stackEl.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        advancePolaroid(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  layoutPolaroids();

  /* =========================================================
     5. CALENDAR BUILDER (NOYABR 2026)
     ========================================================= */
  const calendarDaysEl = document.getElementById("calendar-days");
  const { year, monthIndex, highlightDay } = CONFIG.calendar;
  const firstDayJs = new Date(year, monthIndex, 1).getDay(); // 0=Sun..6=Sat
  const mondayOffset = (firstDayJs + 6) % 7; // Convert to Mon=0..Sun=6
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  for (let i = 0; i < mondayOffset; i++) {
    const empty = document.createElement("span");
    empty.className = "calendar-day";
    calendarDaysEl.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement("span");
    cell.className = "calendar-day";
    cell.textContent = String(d);
    if (d === highlightDay) {
      cell.classList.add("calendar-day--active", "rv-pop");
      cell.style.setProperty("--rv", "4");
    }
    calendarDaysEl.appendChild(cell);
  }

  /* =========================================================
     6. LIVE COUNTDOWN TIMER
     ========================================================= */
  const targetTime = new Date(CONFIG.weddingDateISO).getTime();
  const cdEls = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    minutes: document.getElementById("cd-minutes"),
    seconds: document.getElementById("cd-seconds"),
  };

  function setDigit(el, value) {
    const formatted = String(value).padStart(2, "0");
    if (el.textContent !== formatted) {
      el.textContent = formatted;
      el.classList.remove("cd-tick");
      void el.offsetWidth; // trigger reflow for animation
      el.classList.add("cd-tick");
    }
  }

  function updateCountdown() {
    const diff = Math.max(0, targetTime - Date.now());
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    setDigit(cdEls.days, days);
    setDigit(cdEls.hours, hours);
    setDigit(cdEls.minutes, minutes);
    setDigit(cdEls.seconds, seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();
