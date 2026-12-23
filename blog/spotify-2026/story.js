// Story player. Wide videos (story/wide) from 768px, tall ones (story) below. Tap right/left (or arrows, or arrow keys) to move, hold to pause.
(() => {
  const root = document.querySelector(".story");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const frame = $(".story-frame"), bars = $(".story-bars"), start = $(".story-play"), toggle = $(".story-toggle");
  const now = $(".story-now"), prev = $(".prev"), next = $(".next");
  const vids = [...root.querySelectorAll("video")];
  const fills = vids.map(() => {
    const i = document.createElement("i");
    bars.appendChild(document.createElement("span")).appendChild(i);
    return i;
  });
  let at = 0;
  let playing = false; // what the viewer asked for; a hold pauses without changing it

  const icon = () => {
    toggle.innerHTML = `<i class="bi bi-${playing ? "pause" : "play"}-fill" aria-hidden="true"></i>`;
    toggle.setAttribute("aria-label", playing ? "Pause" : "Play");
    start.hidden = playing || vids[at].currentTime > 0;
  };
  const run = () => vids[at].play().catch((e) => {
    if (e.name === "AbortError") return; // moved on before it started
    playing = false;
    icon();
  });
  const wide = matchMedia("(min-width: 768px)");
  const pick = () => vids.forEach((v) => {
    const base = `story/${wide.matches ? "wide/" : ""}${v.dataset.name}`;
    v.poster = `${base}.jpg`;
    v.src = `${base}.mp4`;
  });
  const show = (i) => {
    vids[at].pause();
    at = i;
    vids.forEach((v, k) => { v.hidden = k !== at; });
    const v = vids[at];
    if (v.readyState) v.currentTime = 0;
    if (playing) run();
    if (vids[at + 1] && playing) vids[at + 1].preload = "auto";
    now.textContent = `${at + 1} of ${vids.length}: ${v.dataset.title}`;
    prev.disabled = at === 0;
    next.disabled = at === vids.length - 1;
    start.lastElementChild.textContent = "Play";
    icon();
  };
  const go = (d) => {
    if (at + d < 0 || at + d >= vids.length) return;
    playing = true;
    show(at + d);
  };
  const flip = () => {
    if (!playing && vids[at].ended && at === vids.length - 1) { playing = true; show(0); return; }
    playing = !playing;
    if (playing) { run(); if (vids[at + 1]) vids[at + 1].preload = "auto"; } else vids[at].pause();
    icon();
  };

  vids.forEach((v, k) => {
    v.addEventListener("ended", () => {
      if (k !== at) return;
      if (at < vids.length - 1) { show(at + 1); return; }
      playing = false;
      icon();
      start.lastElementChild.textContent = "Watch again";
      start.hidden = false;
    });
  });
  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  start.addEventListener("click", flip);
  toggle.addEventListener("click", flip);

  let downAt = 0, held = false, timer;
  const onButton = (e) => e.target.closest("button");
  frame.addEventListener("pointerdown", (e) => {
    if (onButton(e) || e.button) return;
    downAt = e.timeStamp;
    held = false;
    timer = setTimeout(() => { held = true; vids[at].pause(); }, 250);
  });
  const release = () => {
    clearTimeout(timer);
    downAt = 0;
    if (held && playing) run();
    held = false;
  };
  frame.addEventListener("pointerup", (e) => {
    if (!downAt || onButton(e)) return;
    const tap = !held;
    release();
    if (!tap) return;
    const r = frame.getBoundingClientRect();
    if (!playing && !vids[at].currentTime) flip(); // first tap anywhere starts it
    else go(e.clientX < r.left + r.width / 3 ? -1 : 1);
  });
  frame.addEventListener("pointercancel", release);
  frame.addEventListener("pointerleave", () => { if (downAt) release(); });
  frame.addEventListener("contextmenu", (e) => e.preventDefault());

  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === " " && e.target === root) flip();
    else return;
    e.preventDefault();
  });

  // Stop when it scrolls out of view
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && playing) flip();
  }).observe(frame);

  const tick = () => {
    fills.forEach((f, k) => {
      const v = vids[k];
      f.style.width = k < at ? "100%" : k > at ? "0" : `${(100 * v.currentTime) / (v.duration || 1)}%`;
    });
    requestAnimationFrame(tick);
  };
  wide.addEventListener("change", () => { pick(); show(at); });
  pick();
  root.classList.add("ready");
  show(0);
  tick();
})();
