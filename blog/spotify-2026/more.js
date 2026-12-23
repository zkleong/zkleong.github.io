// "More from my year": tap a chart (or its play button) to play it, again to pause. One plays at a time.
(() => {
  const all = [...document.querySelectorAll(".more figure")];
  all.forEach((f) => {
    const v = f.querySelector("video"), b = f.querySelector("button");
    const label = b.getAttribute("aria-label");
    const sync = () => {
      const on = !v.paused && !v.ended;
      b.innerHTML = `<i class="bi bi-${on ? "pause" : "play"}-fill" aria-hidden="true"></i>`;
      b.setAttribute("aria-label", on ? label.replace("Play", "Pause") : label);
    };
    ["play", "pause", "ended"].forEach((e) => v.addEventListener(e, sync));
    const flip = () => {
      if (!v.paused) { v.pause(); return; }
      all.forEach((o) => { if (o !== f) o.querySelector("video").pause(); });
      v.play().catch(() => {});
    };
    b.addEventListener("click", flip);
    v.addEventListener("click", flip);
    f.classList.add("ready");
  });
})();
