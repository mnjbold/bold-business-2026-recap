/* Level 30 Theater — Audio-Reactive, Beat-Synced Interactive Motion-Graphics Engine */
(function () {
  const DATA = window.LEVEL30_DATA;
  if (!DATA) return;

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("theaterCanvas");
  const ctx = canvas.getContext("2d");
  const audio = document.getElementById("level30Audio");

  const startOverlay = document.getElementById("startOverlay");
  const pressStartBtn = document.getElementById("pressStartBtn");
  const skipBtn = document.getElementById("skipToMuseumBtn");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const replayBtn = document.getElementById("replayBtn");
  const captionsBtn = document.getElementById("captionsBtn");
  const muteBtn = document.getElementById("muteBtn");
  const randomWishBtn = document.getElementById("randomWishBtn");
  const seekWrap = document.getElementById("seekWrap");
  const seekFill = document.getElementById("seekFill");
  const timeReadout = document.getElementById("timeReadout");
  const chapterPillsEl = document.getElementById("chapterPills");
  const lyricStage = document.getElementById("lyricStage");
  const wishFloat = document.getElementById("wishFloat");
  const wishBadge = document.getElementById("wishBadge");
  const wishGroup = document.getElementById("wishGroup");
  const wishBody = document.getElementById("wishBody");
  const wishMetric = document.getElementById("wishMetric");
  const wishClose = document.getElementById("wishClose");
  const wishNext = document.getElementById("wishNext");
  const theaterWishCount = document.getElementById("theaterWishCount");
  const doorCta = document.getElementById("doorCta");

  // Web Audio Analyser setup (lazy initialized on user gesture)
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let sourceWired = false;

  function ensureAudioAnalyser() {
    if (sourceWired) {
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      freqData = new Uint8Array(analyser.frequencyBinCount);
      const src = audioCtx.createMediaElementSource(audio);
      src.connect(analyser);
      analyser.connect(audioCtx.destination);
      sourceWired = true;
    } catch (e) {
      // Fallback gracefully to beat grid if media element source is blocked
      analyser = null;
    }
  }

  // Deterministic PRNG
  function seeded(seed) {
    let a = seed;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = seeded(202630);

  // Canvas sizing
  let W = 1280, H = 720, DPR = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = Math.max(320, rect.width);
    H = Math.max(480, rect.height);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  // Album-Art Up-Right Zig-Zag Constellation Arrow (30 normalized points in [-1..1] box)
  const ARROW_POINTS = [
    [-0.54,  0.46], [-0.42,  0.34], [-0.30,  0.22], [-0.22,  0.04], [-0.15, -0.06],
    [-0.08,  0.08], [ 0.00,  0.18], [ 0.07,  0.02], [ 0.16, -0.10], [ 0.25, -0.22],
    [ 0.34, -0.34], [ 0.44, -0.46], [ 0.16, -0.42], [ 0.28, -0.44], [ 0.40, -0.46],
    [ 0.42, -0.30], [ 0.38, -0.14], [ 0.34, -0.02], [-0.46,  0.26], [-0.34,  0.12],
    [-0.24,  0.24], [-0.12,  0.22], [-0.02,  0.02], [ 0.12,  0.06], [ 0.22, -0.06],
    [ 0.04, -0.14], [ 0.24, -0.34], [ 0.32, -0.20], [ 0.52, -0.54], [-0.38,  0.40]
  ];

  // Agentic Network (Verse 2) 7 hub anchors
  const NET_HUBS = [
    { label: "AGENTIC OS",    x: 0.0,   y: -0.02, col: "#06E5EC" },
    { label: "MCP",           x: -0.34, y: -0.24, col: "#3B82F6" },
    { label: "MAVEN",         x: 0.34,  y: -0.24, col: "#FF9F43" },
    { label: "TECHFORCE JR",  x: -0.38, y: 0.16,  col: "#06E5EC" },
    { label: "BOLD CONNECT",  x: 0.38,  y: 0.16,  col: "#FF3D9A" },
    { label: "GROK BOT",      x: -0.16, y: 0.32,  col: "#A78BFA" },
    { label: "PASSION STRUCK",x: 0.18,  y: 0.32,  col: "#F5D06F" }
  ];

  const PALETTE = ["#06E5EC", "#3D7BFF", "#FF3D9A", "#FF9F43", "#7CF8FF"];

  // Build 30 interactive constellation lights
  const nodes = DATA.TEAM_WISHES.map((w, i) => {
    const col = PALETTE[i % PALETTE.length];
    const gridCol = i % 6;
    const gridRow = Math.floor(i / 6);
    const gx = (gridCol - 2.5) * 0.26 + (rand() - 0.5) * 0.08;
    const gy = (gridRow - 2.0) * 0.21 + (rand() - 0.5) * 0.07;
    const ringAng = (i / 30) * Math.PI * 2;
    const ringR = 0.26 + (i % 3) * 0.11;
    const hub = NET_HUBS[i % NET_HUBS.length];
    const subAng = (i * 1.9);
    return {
      idx: i,
      wish: w,
      color: col,
      // Current rendered screen coords
      x: W * 0.5,
      y: H * 0.5,
      r: 7,
      lit: false,
      // Normalized targets per formation
      grid: [gx, gy],
      ring: [Math.cos(ringAng) * ringR, Math.sin(ringAng) * ringR * 0.72],
      net:  [hub.x + Math.cos(subAng) * 0.07, hub.y + Math.sin(subAng) * 0.06],
      arrow: ARROW_POINTS[i]
    };
  });

  // Floating crystalline shards (like the album art)
  const shards = Array.from({ length: 24 }, (_, i) => ({
    x: rand(),
    y: rand(),
    size: 8 + rand() * 18,
    ang: -0.75 + (rand() - 0.5) * 0.3,
    spd: 0.00018 + rand() * 0.00035,
    col: PALETTE[i % PALETTE.length],
    alpha: 0.18 + rand() * 0.35
  }));

  // Cursor / touch trails & shockwaves
  const trails = [];
  const bursts = [];
  const shockwaves = [];
  let hoveredIdx = -1;
  let activeWishIdx = -1;
  let captionsOn = true;
  let lastLyricText = "";
  let lastBeatIndex = -1;
  let hasStarted = false;
  let isVisible = true;
  let virtualTime = 0; // used when previewing/paused on a seeked timestamp

  // Populate chapter pills
  DATA.chapters.forEach((ch) => {
    const btn = document.createElement("button");
    btn.className = "chap-pill";
    btn.dataset.chap = ch.id;
    btn.textContent = ch.label + " · " + ch.title;
    btn.addEventListener("click", () => {
      seekTo(ch.start + 0.15, true);
    });
    chapterPillsEl.appendChild(btn);
  });

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function spawnTheaterBurst(x, y, color, count) {
    const n = reducedMotion ? Math.min(8, count) : count;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
      const sp = 1.6 + Math.random() * 4.8;
      bursts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        decay: 0.02 + Math.random() * 0.02,
        r: 2 + Math.random() * 3.2,
        col: i % 3 === 0 ? "#F5D06F" : color
      });
    }
  }

  function openWish(idx, fromUser) {
    const n = nodes[idx];
    if (!n) return;
    activeWishIdx = idx;
    const newlyLit = !n.lit;
    n.lit = true;
    wishBadge.textContent = n.wish.badge + " // " + (idx + 1) + " OF 30";
    wishGroup.textContent = n.wish.group;
    wishBody.textContent = n.wish.wish;
    wishMetric.textContent = n.wish.metric;
    wishFloat.classList.add("open");
    spawnTheaterBurst(n.x, n.y, n.color, 20);
    const litTotal = nodes.filter(nd => nd.lit).length;
    if (theaterWishCount) theaterWishCount.textContent = litTotal + " / 30 Wishes";
    if (window.MuseumApp) {
      window.MuseumApp.onWishLit(idx, newlyLit, fromUser);
    }
  }

  wishClose.addEventListener("click", () => wishFloat.classList.remove("open"));
  wishNext.addEventListener("click", () => {
    const next = (activeWishIdx + 1) % nodes.length;
    openWish(next, true);
  });
  randomWishBtn.addEventListener("click", () => {
    const unlit = nodes.filter(n => !n.lit);
    const pick = unlit.length ? unlit[Math.floor(Math.random() * unlit.length)] : nodes[Math.floor(Math.random() * nodes.length)];
    openWish(pick.idx, true);
  });

  // Pointer interaction on canvas (hover + trail + click node)
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  canvas.addEventListener("pointermove", (e) => {
    const p = getCanvasPos(e);
    if (!reducedMotion) {
      trails.push({ x: p.x, y: p.y, life: 1, col: Math.random() > 0.5 ? "#06E5EC" : "#FF3D9A", r: 3.5 });
      if (trails.length > 48) trails.shift();
    }
    let best = -1, bestD = 32;
    for (let i = 0; i < nodes.length; i++) {
      const d = Math.hypot(nodes[i].x - p.x, nodes[i].y - p.y);
      if (d < bestD) { bestD = d; best = i; }
    }
    hoveredIdx = best;
    canvas.style.cursor = best >= 0 ? "pointer" : "crosshair";
  });

  canvas.addEventListener("click", (e) => {
    const p = getCanvasPos(e);
    let best = -1, bestD = 42;
    for (let i = 0; i < nodes.length; i++) {
      const d = Math.hypot(nodes[i].x - p.x, nodes[i].y - p.y);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best >= 0) {
      openWish(best, true);
    } else {
      spawnTheaterBurst(p.x, p.y, "#06E5EC", 10);
      if (window.MuseumApp) window.MuseumApp.playChime(74);
    }
  });

  // Playback controls
  function startExperience() {
    hasStarted = true;
    startOverlay.classList.add("hidden");
    ensureAudioAnalyser();
    if (window.MuseumApp) window.MuseumApp.pauseCuratorForTheater();
    const p = audio.play();
    if (p && p.catch) p.catch(() => {});
    playPauseBtn.textContent = "Pause";
    shockwaves.push({ r: 20, maxR: Math.max(W, H) * 0.7, alpha: 0.9, col: "#06E5EC" });
    if (window.MuseumApp) window.MuseumApp.unlockAchievement("press-start", "Co-Op Mode Engaged", 25);
  }

  function seekTo(sec, autoPlay) {
    hasStarted = true;
    startOverlay.classList.add("hidden");
    const clamped = Math.max(0, Math.min(DATA.duration - 0.1, sec));
    virtualTime = clamped;
    try { audio.currentTime = clamped; } catch (e) {}
    if (autoPlay) {
      ensureAudioAnalyser();
      if (window.MuseumApp) window.MuseumApp.pauseCuratorForTheater();
      const p = audio.play();
      if (p && p.catch) p.catch(() => {});
      playPauseBtn.textContent = "Pause";
    }
    updateUIForTime(clamped);
  }

  pressStartBtn.addEventListener("click", startExperience);
  skipBtn.addEventListener("click", () => {
    audio.pause();
    playPauseBtn.textContent = "Play";
    document.getElementById("foyer").scrollIntoView({ behavior: "smooth" });
  });

  playPauseBtn.addEventListener("click", () => {
    if (!hasStarted) { startExperience(); return; }
    if (audio.paused) {
      ensureAudioAnalyser();
      if (window.MuseumApp) window.MuseumApp.pauseCuratorForTheater();
      audio.play().catch(() => {});
      playPauseBtn.textContent = "Pause";
    } else {
      audio.pause();
      playPauseBtn.textContent = "Play";
    }
  });

  replayBtn.addEventListener("click", () => seekTo(0, true));

  captionsBtn.addEventListener("click", () => {
    captionsOn = !captionsOn;
    lyricStage.classList.toggle("captions-off", !captionsOn);
    captionsBtn.textContent = captionsOn ? "Captions: On" : "Captions: Off";
  });

  muteBtn.addEventListener("click", () => {
    audio.muted = !audio.muted;
    muteBtn.textContent = audio.muted ? "Unmute" : "Sound: On";
  });

  seekWrap.addEventListener("click", (e) => {
    const rect = seekWrap.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTo(ratio * DATA.duration, !audio.paused || !hasStarted);
  });

  audio.addEventListener("ended", () => {
    playPauseBtn.textContent = "Replay";
    doorCta.classList.add("visible");
    if (window.MuseumApp) window.MuseumApp.unlockAchievement("full-track", "Level 30 Track Complete", 40);
  });

  // Update Lyrics, Chapter Pills, Scrubber
  function updateUIForTime(t) {
    seekFill.style.width = ((t / DATA.duration) * 100).toFixed(2) + "%";
    timeReadout.textContent = fmtTime(t) + " / " + fmtTime(DATA.duration);

    // Chapter highlight
    const activeChap = DATA.chapters.find(c => t >= c.start && t < c.end) || DATA.chapters[DATA.chapters.length - 1];
    chapterPillsEl.querySelectorAll(".chap-pill").forEach(el => {
      el.classList.toggle("active", el.dataset.chap === activeChap.id);
    });

    // Lyrics
    const curLyric = DATA.lyrics.find(l => t >= l.t && t < l.end);
    const txt = curLyric ? curLyric.text : "";
    if (txt !== lastLyricText) {
      lastLyricText = txt;
      if (txt) {
        lyricStage.innerHTML = '<span class="lyric-line style-' + curLyric.style + '">' + txt + '</span>';
      } else {
        lyricStage.innerHTML = "";
      }
    }

    // Outro museum door CTA
    doorCta.classList.toggle("visible", t >= 145.0);
  }

  // Compute live audio + beat energy
  function getAudioEnergy(t) {
    let bass = 0, mid = 0, treble = 0;
    if (analyser && freqData && !audio.paused) {
      analyser.getByteFrequencyData(freqData);
      let bSum = 0, mSum = 0, tSum = 0;
      for (let i = 0; i < 8; i++) bSum += freqData[i];
      for (let i = 8; i < 32; i++) mSum += freqData[i];
      for (let i = 32; i < 80; i++) tSum += freqData[i];
      bass = bSum / (8 * 255);
      mid = mSum / (24 * 255);
      treble = tSum / (48 * 255);
    }
    // Precomputed 155.95 BPM beat pulse
    const beatPos = Math.max(0, (t - DATA.beatPhase) / DATA.beatPeriod);
    const beatIdx = Math.floor(beatPos);
    const beatFrac = beatPos - beatIdx;
    const isDrop = (t >= 51.4 && t < 76.1) || (t >= 115.0 && t < 140.2);
    const isBuild = (t >= 38.0 && t < 51.4) || (t >= 101.5 && t < 115.0);
    const isIntro = t < 12.2;
    const gridPulse = isIntro ? 0.15 : Math.exp(-beatFrac * 5.2) * (isDrop ? 1.0 : isBuild ? 0.65 : 0.48);

    // Trigger shockwave on strong downbeats during drops
    if (!audio.paused && beatIdx !== lastBeatIndex && beatIdx > 0) {
      lastBeatIndex = beatIdx;
      if (isDrop && beatIdx % 4 === 0 && !reducedMotion) {
        shockwaves.push({
          r: 24,
          maxR: Math.min(W, H) * 0.62,
          alpha: 0.55,
          col: beatIdx % 8 === 0 ? "#06E5EC" : "#FF3D9A"
        });
      }
    }

    return {
      bass: Math.max(bass, gridPulse * 0.72),
      mid: Math.max(mid, gridPulse * 0.45),
      treble: Math.max(treble, gridPulse * 0.35),
      pulse: gridPulse,
      isDrop,
      isBuild
    };
  }

  // Main 60 FPS Render Loop
  function draw(ts) {
    requestAnimationFrame(draw);
    if (!isVisible) return;

    const t = (!audio.paused && !isNaN(audio.currentTime)) ? audio.currentTime : (hasStarted ? (audio.currentTime || virtualTime) : ((ts * 0.001) % 10));
    if (hasStarted) updateUIForTime(t);

    const E = getAudioEnergy(hasStarted ? t : 132); // pre-start shows gentle glowing arrow!
    const cx = W * 0.5;
    const cy = H * 0.48;
    const scale = Math.min(W, H) * 0.84;

    // 1. Deep Cosmic Navy-Violet Backdrop with Beat Glow
    ctx.clearRect(0, 0, W, H);
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * 0.72);
    const glowBoost = E.isDrop ? 0.24 + E.bass * 0.2 : 0.14 + E.bass * 0.12;
    grad.addColorStop(0, "rgba(0, 59, 223, " + glowBoost.toFixed(3) + ")");
    grad.addColorStop(0.45, "rgba(26, 15, 68, 0.55)");
    grad.addColorStop(1, "rgba(5, 6, 20, 0.96)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle tactical grid
    ctx.strokeStyle = "rgba(6, 229, 236, " + (0.045 + E.pulse * 0.035).toFixed(3) + ")";
    ctx.lineWidth = 1;
    const gridStep = W < 600 ? 48 : 64;
    ctx.beginPath();
    for (let x = (cx % gridStep); x < W; x += gridStep) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = (cy % gridStep); y < H; y += gridStep) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();

    // 2. Floating Crystalline Shards (Album Art motif)
    shards.forEach((sh) => {
      if (!reducedMotion) {
        sh.x += sh.spd * (1 + E.bass * 3);
        sh.y -= sh.spd * (1 + E.bass * 3);
        if (sh.x > 1.1) sh.x = -0.1;
        if (sh.y < -0.1) sh.y = 1.1;
      }
      ctx.save();
      ctx.translate(sh.x * W, sh.y * H);
      ctx.rotate(sh.ang);
      ctx.fillStyle = sh.col;
      ctx.globalAlpha = sh.alpha * (0.65 + E.pulse * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, -sh.size);
      ctx.lineTo(sh.size * 0.42, 0);
      ctx.lineTo(0, sh.size * 0.7);
      ctx.lineTo(-sh.size * 0.35, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // 3. Determine Node Formation Targets by Story Beat
    const mode = !hasStarted ? "arrow"
      : t < 12.2 ? "intro"
      : t < 38.0 ? "verse1"
      : t < 51.4 ? "build1"
      : t < 76.1 ? "drop1"
      : t < 101.5 ? "verse2"
      : t < 115.0 ? "build2"
      : "arrow"; // drop2, climax & outro lock into the album-art arrow!

    // Visible node count in Verse 1 (4-5 alone, then all 30 ignite at 19s!)
    const activeCount = !hasStarted ? 30
      : mode === "intro" ? 5
      : mode === "verse1" ? (t < 19.0 ? 5 : Math.min(30, 5 + Math.floor((t - 19.0) * 3.8)))
      : 30;

    // Update node positions smoothly
    const driftT = ts * 0.001;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      let tx = 0, ty = 0;
      if (mode === "intro" || mode === "verse1") {
        tx = n.grid[0]; ty = n.grid[1];
      } else if (mode === "build1") {
        const shrink = 1 - ((t - 38.0) / 13.4) * 0.42;
        const rot = (t - 38.0) * 0.35;
        const rx = n.ring[0] * shrink, ry = n.ring[1] * shrink;
        tx = rx * Math.cos(rot) - ry * Math.sin(rot);
        ty = rx * Math.sin(rot) + ry * Math.cos(rot);
      } else if (mode === "drop1") {
        const expand = 1.05 + E.pulse * 0.14;
        const rot = (t - 51.4) * 0.18;
        const rx = n.ring[0] * expand, ry = n.ring[1] * expand;
        tx = rx * Math.cos(rot) - ry * Math.sin(rot);
        ty = rx * Math.sin(rot) + ry * Math.cos(rot);
      } else if (mode === "verse2") {
        tx = n.net[0]; ty = n.net[1];
      } else if (mode === "build2") {
        const rise = ((t - 101.5) / 13.5);
        tx = n.grid[0] * (1 - rise) + n.arrow[0] * rise;
        ty = n.grid[1] * (1 - rise) + n.arrow[1] * rise;
      } else {
        // Album art up-right arrow
        const s = 1 + E.pulse * 0.05;
        tx = n.arrow[0] * s;
        ty = n.arrow[1] * s;
      }
      const wobX = reducedMotion ? 0 : Math.sin(driftT * 1.4 + i) * 4;
      const wobY = reducedMotion ? 0 : Math.cos(driftT * 1.2 + i * 1.3) * 4;
      const targetX = cx + tx * scale + wobX;
      const targetY = cy + ty * scale + wobY;
      n.x += (targetX - n.x) * 0.11;
      n.y += (targetY - n.y) * 0.11;
      n.r = (i === hoveredIdx ? 11 : (n.lit ? 8.5 : 6.5)) + E.pulse * 2.5;
    }

    // 4. Story-Beat Special Centerpieces
    if (mode === "intro" && hasStarted) {
      // Boot HUD rings & scanline
      ctx.save();
      ctx.strokeStyle = "rgba(6, 229, 236, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 85 + E.pulse * 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, 128, driftT * 0.6, driftT * 0.6 + Math.PI * 1.5);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#06E5EC";
      ctx.font = "600 13px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("BOLD BUSINESS // LEVEL 30 OS BOOT", cx, cy - 10);
      ctx.fillStyle = "#A9B8E2";
      ctx.fillText("BPM 156 // CO-OP PROTOCOL READY", cx, cy + 14);
      ctx.restore();
    }

    if (mode === "build1" || mode === "build2") {
      // Rising tension energy rings / dawn horizon
      ctx.save();
      const prog = mode === "build1" ? (t - 38.0) / 13.4 : (t - 101.5) / 13.5;
      if (mode === "build2") {
        const hGrad = ctx.createLinearGradient(0, H, 0, cy - 120);
        hGrad.addColorStop(0, "rgba(255, 159, 67, " + (0.28 * prog).toFixed(3) + ")");
        hGrad.addColorStop(0.5, "rgba(6, 229, 236, " + (0.16 * prog).toFixed(3) + ")");
        hGrad.addColorStop(1, "rgba(5, 6, 20, 0)");
        ctx.fillStyle = hGrad;
        ctx.fillRect(0, 0, W, H);
      }
      for (let k = 0; k < 3; k++) {
        const rr = 50 + ((prog * 260 + k * 75) % 240);
        ctx.strokeStyle = k % 2 === 0 ? "rgba(6, 229, 236, 0.35)" : "rgba(255, 61, 154, 0.3)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (mode === "drop1") {
      // Giant Kinetic 28 -> 29 -> 30 Counter + LEVEL 30 UNLOCKED
      ctx.save();
      const counterNum = t < 53.0 ? "28" : t < 54.1 ? "29" : "30";
      const pop = 1 + E.pulse * 0.14;
      ctx.translate(cx, cy - 10);
      ctx.scale(pop, pop);
      ctx.textAlign = "center";
      ctx.font = "700 " + Math.round(Math.min(W * 0.2, 146)) + "px 'Spline Sans', sans-serif";
      const tGrad = ctx.createLinearGradient(-80, -60, 80, 60);
      tGrad.addColorStop(0, "#FFFFFF");
      tGrad.addColorStop(0.5, "#06E5EC");
      tGrad.addColorStop(1, "#FF3D9A");
      ctx.fillStyle = tGrad;
      ctx.shadowColor = "rgba(6, 229, 236, 0.6)";
      ctx.shadowBlur = 30;
      ctx.fillText(counterNum, 0, 26);

      if (t >= 54.2) {
        ctx.shadowBlur = 0;
        ctx.font = "700 " + (W < 500 ? 13 : 16) + "px 'IBM Plex Mono', monospace";
        ctx.fillStyle = "#F5D06F";
        ctx.fillText("★  LEVEL 30 UNLOCKED // THIRTY STRONG  ★", 0, 64);
      }
      ctx.restore();
    }

    if (mode === "verse2") {
      // Agentic OS Live Architecture Wires & Packets
      ctx.save();
      const cHub = NET_HUBS[0];
      const hx0 = cx + cHub.x * scale, hy0 = cy + cHub.y * scale;
      for (let i = 1; i < NET_HUBS.length; i++) {
        const hb = NET_HUBS[i];
        const hx = cx + hb.x * scale, hy = cy + hb.y * scale;
        ctx.strokeStyle = "rgba(6, 229, 236, 0.35)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(hx0, hy0);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        // Moving data packet
        const u = (driftT * 0.75 + i * 0.21) % 1;
        const px = hx0 + (hx - hx0) * u;
        const py = hy0 + (hy - hy0) * u;
        ctx.fillStyle = hb.col;
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();

        // Hub pill label
        ctx.font = "600 " + (W < 520 ? 10 : 12) + "px 'IBM Plex Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(7, 12, 36, 0.85)";
        ctx.fillRect(hx - 54, hy - 28, 108, 20);
        ctx.strokeStyle = hb.col;
        ctx.strokeRect(hx - 54, hy - 28, 108, 20);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(hb.label, hx, hy - 14);
      }

      // Human-in-the-loop Hex Seal (92.7s+)
      if (t >= 92.5) {
        ctx.strokeStyle = "#F5D06F";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const hr = 62 + E.pulse * 7;
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k - Math.PI / 6;
          const x = hx0 + Math.cos(a) * hr, y = hy0 + Math.sin(a) * hr;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = "#F5D06F";
        ctx.font = "700 10px 'IBM Plex Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("HUMAN IN THE LOOP", hx0, hy0 + 4);
      }
      ctx.restore();
    }

    // 5. Constellation Network Edges
    ctx.save();
    for (let i = 0; i < activeCount; i++) {
      for (let j = i + 1; j < activeCount; j++) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        const maxD = mode === "arrow" ? scale * 0.24 : scale * 0.28;
        if (d < maxD) {
          const a = (1 - d / maxD) * (mode === "arrow" ? 0.55 : 0.34);
          ctx.strokeStyle = (i + j) % 3 === 0
            ? "rgba(255, 61, 154, " + a.toFixed(3) + ")"
            : "rgba(6, 229, 236, " + a.toFixed(3) + ")";
          ctx.lineWidth = mode === "arrow" ? 1.5 : 1.1;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // 6. Render the 30 Interactive Lights
    for (let i = 0; i < activeCount; i++) {
      const n = nodes[i];
      const isHov = i === hoveredIdx;
      ctx.save();
      ctx.shadowColor = n.lit ? "#F5D06F" : n.color;
      ctx.shadowBlur = isHov ? 24 : (n.lit ? 18 : 12);
      ctx.fillStyle = n.lit ? "#F5D06F" : n.color;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();

      // Inner bright core
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * 0.42, 0, Math.PI * 2);
      ctx.fill();

      if (isHov) {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = "600 11px 'IBM Plex Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText("Tap to wish · " + n.wish.badge, n.x, n.y - n.r - 12);
      }
      ctx.restore();
    }

    // 7. Drop 2 Rapid-Fire 2026 Win Cards (115.2s - 136.8s)
    if (hasStarted && t >= 115.2 && t < 136.9) {
      const card = DATA.winCards.find(c => t >= c.t && t < c.end);
      if (card) {
        const cw = Math.min(340, W - 40);
        const ch = 112;
        const x = W < 700 ? (W - cw) / 2 : 28;
        const y = W < 700 ? 96 : H * 0.24;
        ctx.save();
        ctx.fillStyle = "rgba(8, 14, 44, 0.88)";
        ctx.strokeStyle = "#06E5EC";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, cw, ch, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FF3D9A";
        ctx.font = "700 11px 'IBM Plex Mono', monospace";
        ctx.fillText(card.kicker + " // 2026 WIN", x + 18, y + 26);

        ctx.fillStyle = "#06E5EC";
        ctx.font = "700 32px 'Spline Sans', sans-serif";
        ctx.fillText(card.stat, x + 18, y + 66);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 16px 'Spline Sans', sans-serif";
        ctx.fillText(card.label, x + 128, y + 54);

        ctx.fillStyle = "#A9B8E2";
        ctx.font = "400 12px 'IBM Plex Sans', sans-serif";
        ctx.fillText(card.sub, x + 128, y + 76);
        ctx.restore();
      }
    }

    // 8. Shockwaves, Trails & Click Bursts
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += 10;
      sw.alpha *= 0.93;
      if (sw.alpha < 0.02 || sw.r > sw.maxR) { shockwaves.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = sw.col;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = trails.length - 1; i >= 0; i--) {
      const tr = trails[i];
      tr.life -= 0.045;
      if (tr.life <= 0) { trails.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = tr.life * 0.7;
      ctx.fillStyle = tr.col;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, tr.r * tr.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx; b.y += b.vy;
      b.vx *= 0.95; b.vy *= 0.95;
      b.life -= b.decay;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. Bottom Mini Spectrum Visualizer (24 bars)
    const bars = 24;
    const bw = Math.min(18, (W - 80) / (bars * 1.6));
    const totalW = bars * bw * 1.5;
    const startX = (W - totalW) / 2;
    const baseY = H - 104;
    ctx.save();
    for (let i = 0; i < bars; i++) {
      const fVal = (analyser && freqData && !audio.paused)
        ? freqData[Math.min(freqData.length - 1, i * 2 + 1)] / 255
        : (0.15 + Math.abs(Math.sin(driftT * 5 + i * 0.5)) * E.pulse * 0.75);
      const bh = Math.max(3, fVal * 34);
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,61,154,0.55)" : "rgba(6,229,236,0.55)";
      ctx.fillRect(startX + i * bw * 1.5, baseY - bh, bw, bh);
    }
    ctx.restore();
  }

  // Pause rendering when theater is scrolled completely offscreen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
    }, { threshold: 0.02 }).observe(document.getElementById("level30-theater"));
  }

  requestAnimationFrame(draw);

  // Public API for MuseumApp & QA
  window.Level30Theater = {
    start: startExperience,
    seekTo,
    pause: () => { audio.pause(); playPauseBtn.textContent = "Play"; },
    openWish,
    isPlaying: () => !audio.paused,
    getNodes: () => nodes
  };
})();
