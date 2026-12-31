/* Museum of Bold Momentum — Interactive Exhibits, XP/Achievements, Studio Curator & FX */
(function () {
  const DATA = window.LEVEL30_DATA;
  if (!DATA) return;

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ============================================================
  // 1. MICRO-CHIME SYNTH AUDIO ENGINE (Christmas-card tactile feel)
  // ============================================================
  let sfxOn = true;
  let sfxCtx = null;
  function getSfxCtx() {
    if (!sfxOn) return null;
    if (!sfxCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) sfxCtx = new AC();
    }
    if (sfxCtx && sfxCtx.state === "suspended") sfxCtx.resume().catch(() => {});
    return sfxCtx;
  }

  function playChime(midi, dur = 0.35, gainVal = 0.08) {
    const c = getSfxCtx();
    if (!c) return;
    const now = c.currentTime;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playFanfare() {
    [74, 78, 81, 86].forEach((m, i) => {
      setTimeout(() => playChime(m, 0.55, 0.09), i * 85);
    });
  }

  // ============================================================
  // 2. GLOBAL CONFETTI & SPARK BURST OVERLAY (#fxCanvas)
  // ============================================================
  const fxCanvas = document.getElementById("fxCanvas");
  const fxCtx = fxCanvas.getContext("2d");
  const FX_COLORS = ["#06E5EC", "#003BDF", "#FF3D9A", "#FF9F43", "#F5D06F", "#FFFFFF"];
  let fxParts = [];
  let fxRunning = false;

  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.round(window.innerWidth * dpr);
    fxCanvas.height = Math.round(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeFx);
  resizeFx();

  function runFxLoop() {
    if (fxParts.length === 0) { fxRunning = false; fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight); return; }
    fxRunning = true;
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = fxParts.length - 1; i >= 0; i--) {
      const p = fxParts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      p.rot += p.vr;
      p.life -= p.decay;
      if (p.life <= 0 || p.y > window.innerHeight + 30) { fxParts.splice(i, 1); continue; }
      fxCtx.save();
      fxCtx.globalAlpha = Math.min(1, p.life);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.col;
      fxCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      fxCtx.restore();
    }
    requestAnimationFrame(runFxLoop);
  }

  function burstAt(x, y, count = 24) {
    const n = reducedMotion ? Math.min(8, count) : count;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 6.5;
      fxParts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.2,
        g: 0.14,
        w: 4 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.018 + Math.random() * 0.015,
        col: FX_COLORS[i % FX_COLORS.length]
      });
    }
    if (!fxRunning) runFxLoop();
  }

  function confettiRain(count = 95) {
    const n = reducedMotion ? 22 : count;
    for (let i = 0; i < n; i++) {
      fxParts.push({
        x: Math.random() * window.innerWidth,
        y: -12 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 2.8,
        vy: 2.4 + Math.random() * 3.8,
        g: 0.05,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.2,
        life: 1.4,
        decay: 0.008 + Math.random() * 0.006,
        col: FX_COLORS[i % FX_COLORS.length]
      });
    }
    if (!fxRunning) runFxLoop();
  }

  // ============================================================
  // 3. XP, LEVEL 30 PROGRESSION & ACHIEVEMENTS
  // ============================================================
  let xp = 10;
  const MAX_XP = 300;
  const unlockedAch = new Set();
  const visitedExhibits = new Set();
  const litWishes = new Set();

  const lvlBadge = document.getElementById("lvlBadge");
  const xpFill = document.getElementById("xpBarFill");
  const xpText = document.getElementById("xpText");
  const exhibitsCountEl = document.getElementById("exhibitsCount");
  const achToast = document.getElementById("achToast");
  const achTitleEl = document.getElementById("achTitle");
  let toastTimer = null;

  function updateHud() {
    const level = Math.min(30, Math.max(1, Math.round(1 + (xp / MAX_XP) * 29)));
    lvlBadge.textContent = "LVL " + level + " / 30";
    xpFill.style.width = Math.min(100, (xp / MAX_XP) * 100).toFixed(1) + "%";
    xpText.textContent = xp + " XP";
    exhibitsCountEl.textContent = visitedExhibits.size + "/7 Exhibits · " + litWishes.size + "/30 Wishes";
    if (level >= 30 && !unlockedAch.has("level-30-max")) {
      unlockAchievement("level-30-max", "LEVEL 30 ACHIEVED — THIRTY STRONG!", 0);
      confettiRain(120);
      playFanfare();
    }
  }

  function addXp(amount) {
    xp = Math.min(MAX_XP, xp + amount);
    updateHud();
  }

  function unlockAchievement(id, title, xpBonus = 20) {
    if (unlockedAch.has(id)) return;
    unlockedAch.add(id);
    if (xpBonus > 0) addXp(xpBonus);
    achTitleEl.textContent = title;
    achToast.classList.add("show");
    playChime(81, 0.4, 0.08);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => achToast.classList.remove("show"), 3200);
  }

  // Easter Egg: Tap Level Badge 5 times for Overdrive Mode
  let badgeTaps = 0;
  lvlBadge.addEventListener("click", (e) => {
    badgeTaps++;
    playChime(74 + badgeTaps * 2);
    burstAt(e.clientX, e.clientY, 16);
    if (badgeTaps === 5) {
      badgeTaps = 0;
      confettiRain(130);
      playFanfare();
      unlockAchievement("easter-overdrive", "OVERDRIVE MODE UNLOCKED!", 35);
    }
  });

  // Sound FX toggle
  const sfxToggleBtn = document.getElementById("sfxToggleBtn");
  sfxToggleBtn.addEventListener("click", () => {
    sfxOn = !sfxOn;
    sfxToggleBtn.textContent = sfxOn ? "FX: On" : "FX: Off";
    if (sfxOn) playChime(79);
  });

  // ============================================================
  // 4. STUDIO CURATOR AUDIO TOUR (9 en-US-AndrewNeural MP3s)
  // ============================================================
  const curatorAudio = document.getElementById("curatorAudio");
  const tourToggleBtn = document.getElementById("tourToggleBtn");
  const tourNextBtn = document.getElementById("tourNextBtn");
  const curatorCaption = document.getElementById("curatorCaption");
  const curatorCaptionText = document.getElementById("curatorCaptionText");
  const curatorCaptionClose = document.getElementById("curatorCaptionClose");
  let activeTrackIdx = -1;
  let tourAutoAdvance = false;

  function stopCurator() {
    curatorAudio.pause();
    tourAutoAdvance = false;
    tourToggleBtn.textContent = "Start Audio Tour";
    document.querySelectorAll(".curator-btn").forEach(b => b.classList.remove("playing"));
  }

  function playCuratorTrack(sectionId, autoAdvance) {
    const idx = DATA.curatorTracks.findIndex(t => t.id === sectionId);
    if (idx < 0) return;
    // Never clash with Level 30 Theater song!
    if (window.Level30Theater) window.Level30Theater.pause();

    if (activeTrackIdx === idx && !curatorAudio.paused) {
      stopCurator();
      return;
    }

    activeTrackIdx = idx;
    tourAutoAdvance = !!autoAdvance;
    const tr = DATA.curatorTracks[idx];
    curatorAudio.src = tr.file;
    curatorAudio.play().catch(() => {});
    tourToggleBtn.textContent = "Pause Tour";
    curatorCaptionText.textContent = tr.title + " — " + tr.caption;
    curatorCaption.classList.add("visible");

    document.querySelectorAll(".curator-btn").forEach(b => {
      b.classList.toggle("playing", b.dataset.track === sectionId);
    });
  }

  curatorAudio.addEventListener("ended", () => {
    if (tourAutoAdvance && activeTrackIdx + 1 < DATA.curatorTracks.length) {
      const next = DATA.curatorTracks[activeTrackIdx + 1];
      const el = document.getElementById(next.id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
      playCuratorTrack(next.id, true);
    } else {
      stopCurator();
    }
  });

  tourToggleBtn.addEventListener("click", () => {
    if (!curatorAudio.paused) {
      stopCurator();
    } else {
      const startId = activeTrackIdx >= 0 ? DATA.curatorTracks[activeTrackIdx].id : "foyer";
      playCuratorTrack(startId, true);
    }
  });

  tourNextBtn.addEventListener("click", () => {
    const nextIdx = (activeTrackIdx + 1) % DATA.curatorTracks.length;
    const next = DATA.curatorTracks[nextIdx];
    const el = document.getElementById(next.id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    playCuratorTrack(next.id, true);
  });

  curatorCaptionClose.addEventListener("click", () => curatorCaption.classList.remove("visible"));

  document.querySelectorAll(".curator-btn").forEach((btn) => {
    btn.addEventListener("click", () => playCuratorTrack(btn.dataset.track, false));
  });

  // ============================================================
  // 5. EXHIBIT INTERACTIONS
  // ============================================================

  // Track exhibit scroll visits
  if ("IntersectionObserver" in window) {
    const secObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && en.target.id.startsWith("exhibit-")) {
          if (!visitedExhibits.has(en.target.id)) {
            visitedExhibits.add(en.target.id);
            const portal = document.querySelector('.portal-tile[href="#' + en.target.id + '"]');
            if (portal) portal.classList.add("visited");
            addXp(14);
            if (visitedExhibits.size === 3) unlockAchievement("exhibit-3", "Museum Explorer (3 Exhibits)", 15);
            if (visitedExhibits.size === 7) unlockAchievement("exhibit-all", "All 7 Exhibits Explored!", 30);
          }
        }
      });
    }, { threshold: 0.3 });
    document.querySelectorAll("section[id^='exhibit-']").forEach(s => secObs.observe(s));
  }

  // EXHIBIT 01: Before/After Slider + 30 Interactive Lights Grid
  const leapRange = document.getElementById("leapRange");
  const leapNum = document.getElementById("leapNum");
  const leapPhase = document.getElementById("leapPhase");
  const dotGrid30 = document.getElementById("dotGrid30");

  for (let i = 0; i < 30; i++) {
    const d = document.createElement("button");
    d.className = "grid-light" + (i < 5 ? " lit" : "");
    d.textContent = (i + 1 < 10 ? "0" : "") + (i + 1);
    d.title = DATA.TEAM_WISHES[i].group;
    d.addEventListener("click", (e) => {
      playChime(72 + (i % 12));
      burstAt(e.clientX, e.clientY, 14);
      if (window.Level30Theater) window.Level30Theater.openWish(i, true);
      document.getElementById("level30-theater").scrollIntoView({ behavior: "smooth" });
    });
    dotGrid30.appendChild(d);
  }

  function updateLeapSlider(val) {
    const count = parseInt(val, 10);
    leapNum.textContent = count <= 5 ? "4–5" : (count >= 28 ? "28–30" : String(count));
    leapPhase.textContent = count <= 6 ? "Early 2026 · Curious Explorers"
      : count < 20 ? "Mid 2026 · Playbooks Forming"
      : "Dec 2026 · Daily AI Builders";
    dotGrid30.querySelectorAll(".grid-light").forEach((el, idx) => {
      el.classList.toggle("lit", idx < count);
    });
    if (count >= 28) {
      unlockAchievement("daily-leap", "Daily AI Leap: Level 30 Grid Lit", 20);
    }
  }
  leapRange.addEventListener("input", (e) => {
    updateLeapSlider(e.target.value);
    playChime(68 + Math.floor(e.target.value / 2), 0.14, 0.04);
  });
  // Start at 28 so the visual is immediately alive, and draggable down to 4!
  leapRange.value = "28";
  updateLeapSlider(28);

  // Tap-to-explode Stat Chips
  document.querySelectorAll(".stat-chip").forEach((chip, i) => {
    chip.addEventListener("click", (e) => {
      chip.classList.add("popped");
      playChime(76 + (i % 6) * 2);
      burstAt(e.clientX, e.clientY, 22);
      const insight = chip.dataset.insight;
      if (insight) chip.textContent = insight;
      addXp(5);
    });
  });

  // 3D Flip Cards (Exhibits 02, 04, 07)
  document.querySelectorAll(".flip-card").forEach((card, i) => {
    card.addEventListener("click", (e) => {
      card.classList.toggle("flipped");
      playChime(74 + (i % 7) * 2, 0.25, 0.06);
      burstAt(e.clientX, e.clientY, 10);
      addXp(4);
    });
  });

  // EXHIBIT 02: Ask JR Command Simulator
  const JR_RESPONSES = {
    fiber: "JR TODAY BRIEF // 14 matched fiber technicians verified in TX & FL · 100% structured skills + equipment tags · 3 calendar holds suggested for recruiter review.",
    tags:  "STRUCTURED TAGGING LIVE // Equipment brands, certifications, and state availability indexed across the Mercury Z Virtual Bench — zero manual spreadsheet hunting.",
    outreach: "MASS OUTREACH TELEMETRY // 9 batches sent -> 805 technicians reached -> 53 direct in-app TechForce form replies -> 734 clean opt-out-excluded calling list ready."
  };
  const jrOutput = document.getElementById("jrOutput");
  document.querySelectorAll(".jr-prompt-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".jr-prompt-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const msg = JR_RESPONSES[btn.dataset.prompt] || "";
      jrOutput.textContent = msg;
      playChime(81);
      burstAt(e.clientX, e.clientY, 14);
      unlockAchievement("ask-jr", "Ask JR Whisperer", 18);
    });
  });

  // EXHIBIT 03: Bold Connect 4-Stage Pipeline Simulator
  const pipeNodes = document.querySelectorAll(".pipe-node");
  const pipeLog = document.getElementById("pipeLog");
  const PIPE_MSGS = [
    "STAGE 01 // Inbound business call answered instantaneously by live Retell AI voice agent.",
    "STAGE 02 // Google Cloud Run backend processes intent, validates caller context, and triggers webhook.",
    "STAGE 03 // IT Support agent logs structured ticket directly into Jira Service Desk portal.",
    "STAGE 04 // Live reporting dashboard on Vercel updates ops metrics in real time."
  ];
  pipeNodes.forEach((node, idx) => {
    node.addEventListener("click", (e) => {
      pipeNodes.forEach(n => n.classList.remove("active"));
      node.classList.add("active");
      pipeLog.textContent = PIPE_MSGS[idx];
      playChime(74 + idx * 3);
      burstAt(e.clientX, e.clientY, 12);
    });
  });
  document.getElementById("simCallBtn").addEventListener("click", (e) => {
    burstAt(e.clientX, e.clientY, 18);
    PIPE_MSGS.forEach((m, idx) => {
      setTimeout(() => {
        pipeNodes.forEach(n => n.classList.remove("active"));
        pipeNodes[idx].classList.add("active");
        pipeLog.textContent = m;
        playChime(74 + idx * 3);
        if (idx === 3) unlockAchievement("bold-connect-sim", "Signal Verified: Voice to Jira", 18);
      }, idx * 450);
    });
  });

  // EXHIBIT 05: Animated Counters on Scroll + Friday Sync Toy
  const counterVals = document.querySelectorAll(".counter-val[data-target]");
  if ("IntersectionObserver" in window) {
    const cObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (el.dataset.done) return;
        el.dataset.done = "1";
        const target = parseInt(el.dataset.target, 10);
        const start = performance.now();
        function step(now) {
          const p = Math.min(1, (now - start) / 900);
          el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    counterVals.forEach(c => cObs.observe(c));
  }

  const syncLog = document.getElementById("syncLog");
  document.getElementById("fridaySyncBtn").addEventListener("click", (e) => {
    burstAt(e.clientX, e.clientY, 24);
    playFanfare();
    syncLog.textContent = "AUTONOMOUS FRIDAY SYNC // 346 Dec leads live in Nutshell · 0 duplicates · 300 verified leads queued for Jan 1 · Client-approved weekly cadence active!";
    unlockAchievement("lead-engine", "Lead Engine Verified (0 Duplicates)", 22);
  });

  // EXHIBIT 06: Christmas-Card Chime Pad
  const chimeOrbs = document.querySelectorAll(".chime-orb");
  const litOrbs = new Set();
  const chimeStatus = document.getElementById("chimeStatus");
  const CHIME_NOTES = [74, 78, 81];
  chimeOrbs.forEach((orb, idx) => {
    orb.addEventListener("click", (e) => {
      orb.classList.add("lit");
      litOrbs.add(idx);
      playChime(CHIME_NOTES[idx], 0.5, 0.09);
      burstAt(e.clientX, e.clientY, 16);
      if (litOrbs.size === 3) {
        chimeStatus.textContent = "CHORD COMPLETE // Interactive Holiday Card -> Reusable Grok Bot Skill with plain-English guide unlocked for the whole team!";
        playFanfare();
        unlockAchievement("skill-crafter", "Craft & Culture: Skill Shared", 20);
      }
    });
  });

  // EXHIBIT 07: 2027 Readiness Meter
  const roadmapChecks = document.querySelectorAll("#exhibit-07 .flip-card");
  const readinessFill = document.getElementById("readinessFill");
  const readinessLabel = document.getElementById("readinessLabel");
  roadmapChecks.forEach((c) => {
    c.addEventListener("click", () => {
      const flippedCount = document.querySelectorAll("#exhibit-07 .flip-card.flipped").length;
      const pct = Math.round((flippedCount / roadmapChecks.length) * 100);
      readinessFill.style.width = pct + "%";
      readinessLabel.textContent = flippedCount + " / " + roadmapChecks.length + " 2027 Pillars Reviewed (" + pct + "%)";
      if (flippedCount === roadmapChecks.length) {
        unlockAchievement("horizon-2027", "2027 Horizon Locked In", 22);
      }
    });
  });

  // FINALE: Light the 2027 Beacon + 30 Lights Wish Wall
  const wishWallGrid = document.getElementById("wishWallGrid");
  const beaconMsg = document.getElementById("beaconMsg");
  DATA.TEAM_WISHES.forEach((w, idx) => {
    const tile = document.createElement("div");
    tile.className = "wish-tile";
    tile.dataset.idx = idx;
    tile.innerHTML = '<div style="font-family:var(--font-mono);font-size:10px;color:var(--bb-cyan);margin-bottom:4px;">' + w.badge + ' · ' + w.metric + '</div>'
      + '<div style="font-family:var(--font-display);font-weight:700;font-size:14px;margin-bottom:6px;color:#fff;">' + w.group + '</div>'
      + '<div style="font-size:12.5px;color:var(--ink-muted);line-height:1.45;">' + w.wish + '</div>';
    tile.addEventListener("click", (e) => {
      tile.classList.add("lit");
      onWishLit(idx, !litWishes.has(idx), true);
      burstAt(e.clientX, e.clientY, 18);
    });
    wishWallGrid.appendChild(tile);
  });

  document.getElementById("lightBeaconBtn").addEventListener("click", (e) => {
    confettiRain(140);
    burstAt(e.clientX, e.clientY, 36);
    playFanfare();
    beaconMsg.style.display = "block";
    unlockAchievement("beacon-2027", "2027 Beacon Lit — Thank You, Team!", 35);
  });

  document.getElementById("lightAllWishesBtn").addEventListener("click", (e) => {
    DATA.TEAM_WISHES.forEach((_, idx) => {
      litWishes.add(idx);
      const t = wishWallGrid.querySelector('.wish-tile[data-idx="' + idx + '"]');
      if (t) t.classList.add("lit");
      if (window.Level30Theater) {
        const nds = window.Level30Theater.getNodes();
        if (nds[idx]) nds[idx].lit = true;
      }
    });
    const twc = document.getElementById("theaterWishCount");
    if (twc) twc.textContent = "30 / 30 Wishes";
    confettiRain(100);
    playFanfare();
    unlockAchievement("all-30-wishes", "All 30 Team Lights Lit!", 40);
    updateHud();
  });

  function onWishLit(idx, newlyLit, fromUser) {
    litWishes.add(idx);
    const t = wishWallGrid.querySelector('.wish-tile[data-idx="' + idx + '"]');
    if (t) t.classList.add("lit");
    if (fromUser) playChime(74 + (idx % 10));
    if (newlyLit) addXp(6);
    if (litWishes.size === 1) unlockAchievement("first-wish", "First Teammate Light Wished", 12);
    if (litWishes.size === 10) unlockAchievement("ten-wishes", "10 Lights Shining Bright", 20);
    updateHud();
  }

  // Expose API to Level30Theater
  window.MuseumApp = {
    playChime,
    playFanfare,
    burstAt,
    confettiRain,
    unlockAchievement,
    onWishLit,
    pauseCuratorForTheater: stopCurator
  };

  updateHud();
})();
