(() => {
  "use strict";

  const WEDDING = new Date("2026-12-23T18:00:00+05:00");

  /* ---------- musiqa ---------- */
  const audio = document.getElementById("bg-audio");
  const musicBtn = document.getElementById("music-btn");
  const setPlaying = (on) => {
    musicBtn.classList.toggle("is-playing", on);
    musicBtn.setAttribute("aria-label", on ? "Musiqani o'chirish" : "Musiqani yoqish");
  };
  const play = () => audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  musicBtn.addEventListener("click", () => {
    if (audio.paused) play();
    else { audio.pause(); setPlaying(false); }
  });

  /* ---------- konvert ---------- */
  const intro = document.getElementById("intro");
  const envelope = document.getElementById("envelope");
  document.body.classList.add("is-locked");
  let opened = false;
  const openInvite = () => {
    if (opened) return;
    opened = true;
    play();
    intro.classList.add("is-open");
    setTimeout(() => {
      intro.classList.add("is-gone");
      document.body.classList.remove("is-locked");
      revealVisible();
    }, 1700);
    setTimeout(() => intro.remove(), 2700);
  };
  envelope.addEventListener("click", openInvite);

  /* ---------- reveal ---------- */
  const rvEls = [...document.querySelectorAll(".page .rv")];
  document.querySelectorAll("section").forEach((sec) => {
    sec.querySelectorAll(".rv").forEach((el, i) => el.style.setProperty("--d", `${i * 110}ms`));
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting && !document.body.classList.contains("is-locked")) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  rvEls.forEach((el) => io.observe(el));
  function revealVisible() {
    rvEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.95) { el.classList.add("in"); io.unobserve(el); }
    });
  }

  /* ---------- countdown ---------- */
  const cd = {
    d: document.getElementById("cd-days"),
    h: document.getElementById("cd-hours"),
    m: document.getElementById("cd-minutes"),
    s: document.getElementById("cd-seconds"),
  };
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    let diff = Math.max(0, WEDDING - Date.now());
    const s = Math.floor(diff / 1000);
    cd.d.textContent = pad(Math.floor(s / 86400));
    cd.h.textContent = pad(Math.floor((s % 86400) / 3600));
    cd.m.textContent = pad(Math.floor((s % 3600) / 60));
    cd.s.textContent = pad(s % 60);
  };
  tick();
  setInterval(tick, 1000);

  /* ---------- kalendar (dushanbadan boshlanadi) ---------- */
  const calDays = document.getElementById("cal-days");
  const y = 2026, mo = 11; // dekabr
  const offset = (new Date(y, mo, 1).getDay() + 6) % 7;
  const total = new Date(y, mo + 1, 0).getDate();
  for (let i = 0; i < offset; i++) calDays.appendChild(document.createElement("span"));
  for (let d = 1; d <= total; d++) {
    const el = document.createElement("span");
    el.textContent = d;
    if (d === 23) el.className = "is-day";
    calDays.appendChild(el);
  }

  /* ---------- galereya ---------- */
  const track = document.getElementById("gallery-track");
  const frames = [...track.querySelectorAll(".frame")];
  const dots = document.getElementById("gallery-dots");
  frames.forEach((f, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `${i + 1}-surat`);
    b.addEventListener("click", () => f.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }));
    dots.appendChild(b);
  });
  const setActive = () => {
    const c = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    frames.forEach((f, i) => {
      const dist = Math.abs(f.offsetLeft + f.offsetWidth / 2 - c);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    frames.forEach((f, i) => f.classList.toggle("is-active", i === best));
    [...dots.children].forEach((d, i) => d.classList.toggle("is-active", i === best));
  };
  track.addEventListener("scroll", () => requestAnimationFrame(setActive), { passive: true });
  setActive();
})();
