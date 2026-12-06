/* Podcast player: waveform seek bar drawn from precomputed peaks. */
(() => {
  const root = document.getElementById("player");
  if (!root) return;
  const audio = root.querySelector("audio");
  const btn = root.querySelector(".play-btn");
  const wave = root.querySelector(".wave");
  const cur = document.getElementById("t-cur");
  const dur = document.getElementById("t-dur");
  const rateBtn = root.querySelector(".ctl-rate");
  const peaks = JSON.parse(root.dataset.peaks || "[]");
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  peaks.forEach((p) => {
    const bar = document.createElement("span");
    bar.style.setProperty("--h", Math.max(0.08, p).toFixed(3));
    wave.append(bar);
  });
  const bars = [...wave.children];

  let total = 294.9;
  const paint = () => {
    const t = audio.currentTime || 0;
    const frac = total ? t / total : 0;
    const lit = Math.round(frac * bars.length);
    bars.forEach((b, i) => b.classList.toggle("on", i < lit));
    cur.textContent = fmt(t);
    wave.setAttribute("aria-valuenow", String(Math.round(t)));
    wave.setAttribute("aria-valuetext", `${fmt(t)} of ${fmt(total)}`);
  };

  audio.addEventListener("loadedmetadata", () => {
    total = audio.duration;
    dur.textContent = fmt(total);
    wave.setAttribute("aria-valuemax", String(Math.round(total)));
  });
  audio.addEventListener("timeupdate", paint);
  const sync = () => {
    const playing = !audio.paused;
    root.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? "Pause episode" : "Play episode");
  };
  audio.addEventListener("play", sync);
  audio.addEventListener("pause", sync);
  audio.addEventListener("ended", sync);

  btn.addEventListener("click", () => (audio.paused ? audio.play() : audio.pause()));

  const seekTo = (frac) => {
    audio.currentTime = Math.min(total, Math.max(0, frac * total));
    paint();
  };
  wave.addEventListener("click", (e) => {
    const r = wave.getBoundingClientRect();
    seekTo((e.clientX - r.left) / r.width);
  });
  wave.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { audio.currentTime = Math.min(total, audio.currentTime + 5); e.preventDefault(); }
    if (e.key === "ArrowLeft") { audio.currentTime = Math.max(0, audio.currentTime - 5); e.preventDefault(); }
    if (e.key === " " || e.key === "Enter") { audio.paused ? audio.play() : audio.pause(); e.preventDefault(); }
    paint();
  });

  root.querySelectorAll("[data-skip]").forEach((b) =>
    b.addEventListener("click", () => {
      audio.currentTime = Math.min(total, Math.max(0, audio.currentTime + Number(b.dataset.skip)));
      paint();
    })
  );

  const rates = [1, 1.25, 1.5, 2];
  rateBtn.addEventListener("click", () => {
    const next = rates[(rates.indexOf(audio.playbackRate) + 1) % rates.length];
    audio.playbackRate = next;
    rateBtn.textContent = `${next}×`;
  });
})();
