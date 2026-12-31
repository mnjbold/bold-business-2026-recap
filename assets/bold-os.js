/* Bold OS — 2026 Edition Interactive Desktop & App Suite */
(function () {
  // Single constant for the finale music track — easy to swap later!
  const FINALE_MUSIC_CONFIG = {
    src: "assets/audio/level-30.mp3",
    startSec: 111.0, // ~01:51 climax build & drop
    endSec: 154.0,
    fadeInSec: 2.2
  };

  const CORE_APPS = [
    { id: "ai-adoption",    name: "AI Adoption",     short: "AI",  color: "linear-gradient(135deg,#003BDF,#06E5EC)", badge: "STATS APP" },
    { id: "techforce",      name: "TechForce + JR",  short: "TF",  color: "linear-gradient(135deg,#0052FF,#4446DB)", badge: "RECRUITING" },
    { id: "bold-connect",   name: "Bold Connect",    short: "BC",  color: "linear-gradient(135deg,#06B6D4,#003BDF)", badge: "VOICE AI" },
    { id: "agent-ops",      name: "Agent Ops",       short: "OPS", color: "linear-gradient(135deg,#4446DB,#7C3AED)", badge: "GROK BOT" },
    { id: "passion-struck", name: "Passion Struck",  short: "PS",  color: "linear-gradient(135deg,#0EA5E9,#0284C7)", badge: "CLIENT CRM" },
    { id: "craft-culture",  name: "Craft & Culture", short: "CC",  color: "linear-gradient(135deg,#EC4899,#8B5CF6)", badge: "GALLERY" },
    { id: "roadmap",        name: "2027 Roadmap",    short: "27",  color: "linear-gradient(135deg,#F59E0B,#EA580C)", badge: "ROADMAP" },
    { id: "wishes",         name: "Wishes.exe",      short: "★",   color: "linear-gradient(135deg,#F5D06F,#FF3D9A)", badge: "FINALE" }
  ];

  const UTILITY_APPS = [
    { id: "welcome",     name: "Start Here",       short: "?",   color: "linear-gradient(135deg,#001654,#003BDF)", badge: "GUIDE" },
    { id: "notepad",     name: "Release Notes",    short: "TXT", color: "linear-gradient(135deg,#334155,#475569)", badge: "NOTEPAD" },
    { id: "recycle-bin", name: "Recycle Bin",      short: "BIN", color: "linear-gradient(135deg,#1E293B,#0F172A)", badge: "2026 TRASH" }
  ];

  const ALL_APPS = [...CORE_APPS, ...UTILITY_APPS];
  const stamped = new Set();
  const openWindows = new Map();
  let topZ = 30;
  let sfxOn = false; // subtle click SFX, off by default per spec
  let sfxCtx = null;

  function playClickSfx(freq = 640) {
    if (!sfxOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!sfxCtx && AC) sfxCtx = new AC();
      if (!sfxCtx) return;
      if (sfxCtx.state === "suspended") sfxCtx.resume().catch(() => {});
      const now = sfxCtx.currentTime;
      const o = sfxCtx.createOscillator();
      const g = sfxCtx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.035, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      o.connect(g); g.connect(sfxCtx.destination);
      o.start(now); o.stop(now + 0.09);
    } catch (e) {}
  }

  // ============================================================
  // 1. BOOT & LOGIN SEQUENCE
  // ============================================================
  const bootScreen = document.getElementById("bootScreen");
  const bootBar = document.getElementById("bootBar");
  const bootStatus = document.getElementById("bootStatus");
  const bootSkipBtn = document.getElementById("bootSkipBtn");
  const loginScreen = document.getElementById("loginScreen");
  const loginBtn = document.getElementById("loginBtn");

  const BOOT_STEPS = [
    [22, "Loading Bold Business 2026 achievements..."],
    [48, "Mounting TechForce + JR & Bold Connect..."],
    [76, "Syncing Agent Ops & Passion Struck CRM..."],
    [100, "Bold OS — 2026 Edition ready."]
  ];
  let bootDone = false;
  let bootTimers = [];

  function finishBoot() {
    if (bootDone) return;
    bootDone = true;
    bootTimers.forEach(clearTimeout);
    bootScreen.classList.add("hidden");
  }

  BOOT_STEPS.forEach(([pct, msg], i) => {
    bootTimers.push(setTimeout(() => {
      bootBar.style.width = pct + "%";
      bootStatus.textContent = msg;
      if (i === BOOT_STEPS.length - 1) {
        bootTimers.push(setTimeout(finishBoot, 450));
      }
    }, 350 + i * 700));
  });
  bootSkipBtn.addEventListener("click", finishBoot);

  loginBtn.addEventListener("click", () => {
    playClickSfx(780);
    loginScreen.classList.add("hidden");
    // Open friendly Start Here guide automatically
    openApp("welcome");
  });

  // ============================================================
  // 2. DESKTOP ICONS & START MENU
  // ============================================================
  const iconGrid = document.getElementById("iconGrid");
  const startMenu = document.getElementById("startMenu");
  const startBtn = document.getElementById("startBtn");
  const passportChip = document.getElementById("passportChip");
  const sfxChip = document.getElementById("sfxChip");
  const tbWins = document.getElementById("tbWins");
  const windowLayer = document.getElementById("windowLayer");

  ALL_APPS.forEach((app) => {
    const btn = document.createElement("button");
    btn.className = "desk-icon";
    btn.dataset.app = app.id;
    btn.innerHTML =
      '<span class="stamp-dot">✓</span>' +
      '<span class="desk-icon-box" style="background:' + app.color + '">' + app.short + '</span>' +
      '<span class="desk-icon-label">' + app.name + '</span>';
    btn.addEventListener("click", () => openApp(app.id));
    iconGrid.appendChild(btn);

    const sm = document.createElement("button");
    sm.className = "sm-item";
    sm.innerHTML = '<span>' + app.name + '</span><span style="font-family:var(--font-mono);font-size:10px;color:var(--bb-cyan);">' + app.badge + '</span>';
    sm.addEventListener("click", () => {
      startMenu.classList.remove("open");
      openApp(app.id);
    });
    startMenu.appendChild(sm);
  });

  startBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    playClickSfx(520);
    startMenu.classList.toggle("open");
  });
  document.addEventListener("click", () => startMenu.classList.remove("open"));

  passportChip.addEventListener("click", () => openApp("welcome"));
  sfxChip.addEventListener("click", () => {
    sfxOn = !sfxOn;
    sfxChip.textContent = sfxOn ? "Click FX: On" : "Click FX: Off";
    if (sfxOn) playClickSfx(820);
  });

  function updatePassport() {
    passportChip.textContent = "Passport: " + stamped.size + " / 8";
    CORE_APPS.forEach((a) => {
      const ic = iconGrid.querySelector('.desk-icon[data-app="' + a.id + '"]');
      if (ic) ic.classList.toggle("stamped", stamped.has(a.id));
    });
    // Glow Wishes.exe once 3+ apps are explored
    const wishesIc = iconGrid.querySelector('.desk-icon[data-app="wishes"]');
    if (wishesIc) wishesIc.classList.toggle("wishes-glow", stamped.size >= 3 && !stamped.has("wishes"));

    // Refresh Start Here stamp pills if open
    const guideStamps = document.getElementById("guideStamps");
    if (guideStamps) {
      guideStamps.innerHTML = CORE_APPS.map(a =>
        '<button type="button" class="hs-btn ' + (stamped.has(a.id) ? "active" : "") + '" data-open="' + a.id + '">' +
        (stamped.has(a.id) ? "✓ " : "○ ") + a.name + '</button>'
      ).join("");
      guideStamps.querySelectorAll("[data-open]").forEach(b =>
        b.addEventListener("click", () => openApp(b.dataset.open))
      );
    }
  }

  // ============================================================
  // 3. WINDOW MANAGER (DRAGGABLE, MINIMIZE, CLOSE, FOCUS)
  // ============================================================
  function renderTaskbarPills() {
    tbWins.innerHTML = "";
    openWindows.forEach((winEl, id) => {
      const app = ALL_APPS.find(a => a.id === id);
      const pill = document.createElement("button");
      pill.className = "tb-win-pill" + (!winEl.classList.contains("minimized") && winEl.classList.contains("focused") ? " active" : "");
      pill.textContent = app ? app.name : id;
      pill.addEventListener("click", () => {
        if (winEl.classList.contains("minimized")) {
          winEl.classList.remove("minimized");
          focusWindow(id);
        } else if (winEl.classList.contains("focused")) {
          winEl.classList.add("minimized");
          renderTaskbarPills();
        } else {
          focusWindow(id);
        }
      });
      tbWins.appendChild(pill);
    });
  }

  function focusWindow(id) {
    openWindows.forEach((el, k) => el.classList.toggle("focused", k === id));
    const el = openWindows.get(id);
    if (el) {
      topZ += 1;
      el.style.zIndex = String(topZ);
    }
    renderTaskbarPills();
  }

  function makeDraggable(winEl, barEl) {
    let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    barEl.addEventListener("pointerdown", (e) => {
      if (window.innerWidth <= 768 || e.target.closest("button")) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      ox = winEl.offsetLeft; oy = winEl.offsetTop;
      barEl.setPointerCapture(e.pointerId);
    });
    barEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const nx = Math.max(8, Math.min(window.innerWidth - 180, ox + (e.clientX - sx)));
      const ny = Math.max(8, Math.min(window.innerHeight - 100, oy + (e.clientY - sy)));
      winEl.style.left = nx + "px";
      winEl.style.top = ny + "px";
    });
    barEl.addEventListener("pointerup", () => { dragging = false; });
  }

  function openApp(id) {
    playClickSfx(680);
    if (CORE_APPS.some(a => a.id === id)) {
      stamped.add(id);
      updatePassport();
    }
    if (id === "wishes") {
      openWishesFinale();
      return;
    }
    if (openWindows.has(id)) {
      const existing = openWindows.get(id);
      existing.classList.remove("minimized");
      focusWindow(id);
      return;
    }
    const app = ALL_APPS.find(a => a.id === id);
    if (!app) return;

    const win = document.createElement("section");
    win.className = "os-window";
    win.dataset.app = id;
    const offset = (openWindows.size % 5) * 26;
    const startLeft = Math.min(window.innerWidth - 880, 260 + offset);
    win.style.left = Math.max(24, startLeft) + "px";
    win.style.top = (28 + offset) + "px";

    win.innerHTML =
      '<div class="win-bar">' +
        '<div class="win-bar-left"><span class="win-badge">' + app.badge + '</span><span class="win-title">' + app.name + '</span></div>' +
        '<div class="win-controls">' +
          '<button type="button" class="win-ctrl min" aria-label="Minimize">—</button>' +
          '<button type="button" class="win-ctrl close" aria-label="Close">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="win-body">' + buildAppContent(id) + '</div>';

    win.addEventListener("pointerdown", () => focusWindow(id));
    win.querySelector(".min").addEventListener("click", (e) => {
      e.stopPropagation();
      win.classList.add("minimized");
      renderTaskbarPills();
    });
    win.querySelector(".close").addEventListener("click", (e) => {
      e.stopPropagation();
      win.remove();
      openWindows.delete(id);
      renderTaskbarPills();
    });

    makeDraggable(win, win.querySelector(".win-bar"));
    windowLayer.appendChild(win);
    openWindows.set(id, win);
    wireAppInteractions(id, win);
    focusWindow(id);
  }

  // ============================================================
  // 4. APP CONTENT TEMPLATES (PLAIN LANGUAGE + REAL MOCKUPS)
  // ============================================================
  function buildAppContent(id) {
    if (id === "welcome") {
      return (
        '<div class="app-summary"><strong>Welcome to Bold OS — 2026 Edition!</strong> Open each app on the desktop to see the real systems we built this year, explore the interactive mockups, and collect all 8 stamps — then open <strong>Wishes.exe</strong> for the fireworks finale.</div>' +
        '<div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);margin-bottom:8px;">YOUR 2026 EXPLORER PASSPORT (CLICK ANY APP TO LAUNCH)</div>' +
        '<div class="hotspot-bar" id="guideStamps"></div>' +
        '<div class="quote-grid" style="margin-top:14px;">' +
          '<div class="quote-card"><strong>No audio surprises:</strong> Everything stays quiet while you browse. Music and fireworks play only when you open <strong>Wishes.exe</strong>.</div>' +
          '<div class="quote-card"><strong>Tip:</strong> Try dragging windows on desktop, checking the <strong>Recycle Bin</strong>, or reading <strong>Release Notes</strong>.</div>' +
        '</div>'
      );
    }

    if (id === "ai-adoption") {
      return (
        '<div class="app-summary"><strong>What it means:</strong> In 2026, AI stopped being an experiment for a handful of people and became a daily work tool across Bold Business.</div>' +
        '<div class="kpi-strip">' +
          '<div class="kpi-card"><div class="kpi-num">4–5</div><div class="kpi-lbl">Early 2026 explorers</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">28–30</div><div class="kpi-lbl">Daily AI users by Dec 2026</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">~6×</div><div class="kpi-lbl">Team adoption growth</div></div>' +
        '</div>' +
        '<div class="hotspot-bar">' +
          '<button type="button" class="hs-btn" data-mode="before">Before: Early 2026 (4–5)</button>' +
          '<button type="button" class="hs-btn active" data-mode="after">After: Dec 2026 (28–30)</button>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1.25fr 1fr;gap:12px;margin-bottom:14px;">' +
          '<div class="adopt-grid" id="adoptDots"></div>' +
          '<div class="bar-chart">' +
            '<div class="bar-col"><div class="bar-val">5</div><div class="bar-fill" style="height:18%"></div><div class="bar-q">Q1</div></div>' +
            '<div class="bar-col"><div class="bar-val">11</div><div class="bar-fill" style="height:38%"></div><div class="bar-q">Q2</div></div>' +
            '<div class="bar-col"><div class="bar-val">19</div><div class="bar-fill" style="height:64%"></div><div class="bar-q">Q3</div></div>' +
            '<div class="bar-col"><div class="bar-val">28–30</div><div class="bar-fill" style="height:96%"></div><div class="bar-q">Q4</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="quote-grid">' +
          '<div class="quote-card">"28 teammates now actively use AI every day in real company operations."<div class="quote-role">— AI Architecture Lead · Dec 30 Huddle</div></div>' +
          '<div class="quote-card">"TechForce streamlined resource management and migration tasks for our recruiters."<div class="quote-role">— Engineering Team · Dec 30 Huddle</div></div>' +
        '</div>'
      );
    }

    if (id === "techforce") {
      return (
        '<div class="app-summary"><strong>What it does:</strong> TechForce is our AI-native recruiting platform for Mercury Z&rsquo;s Virtual Bench, helping recruiters find qualified technicians faster and run clean outreach without spreadsheet chaos.</div>' +
        '<div class="kpi-strip">' +
          '<div class="kpi-card"><div class="kpi-num">9</div><div class="kpi-lbl">Mass-outreach batches</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">805</div><div class="kpi-lbl">Technicians reached</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">53</div><div class="kpi-lbl">In-app form replies</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">734</div><div class="kpi-lbl">Clean opt-out-safe list</div></div>' +
        '</div>' +
        '<div class="hotspot-bar">' +
          '<button type="button" class="hs-btn active" data-hs="today">1. Today Brief</button>' +
          '<button type="button" class="hs-btn" data-hs="jr">2. Ask JR Dock</button>' +
          '<button type="button" class="hs-btn" data-hs="tags">3. Equipment &amp; Skills Tags</button>' +
          '<button type="button" class="hs-btn" data-hs="form">4. Outreach &amp; In-App Form</button>' +
        '</div>' +
        '<div class="hs-explain" id="tfExplain"><span>TODAY BRIEF:</span> Surfaces top unfilled roles, fresh form replies, and suggested follow-ups the moment a recruiter logs in.</div>' +
        '<div class="mockup-box">' +
          '<div class="mockup-bar"><span>TechForce // Mercury Z Virtual Bench (Recreated UI Mockup · Sample Data)</span><span>Classic Light Theme</span></div>' +
          '<div class="tf-mock">' +
            '<div class="tf-side">' +
              '<div class="tf-nav-item active">Today Brief</div>' +
              '<div class="tf-nav-item">Talent Bench</div>' +
              '<div class="tf-nav-item">Mass Outreach</div>' +
              '<div class="tf-nav-item">In-App Form</div>' +
              '<div class="tf-nav-item">Opt-Out Rules</div>' +
            '</div>' +
            '<div class="tf-main">' +
              '<div id="tfZoneToday" class="highlight-ring" style="padding:8px;border-radius:10px;margin-bottom:8px;">' +
                '<div style="font-weight:700;color:var(--bb-navy);margin-bottom:6px;">Today Priorities · 3 Open Fiber Roles</div>' +
                '<div class="tf-row"><div><strong>Sample Tech #1042</strong> · Dallas, TX<br/><span id="tfZoneTags"><span class="tf-tag">Fiber Splicing</span><span class="tf-tag">OTDR</span><span class="tf-tag">Bucket Truck</span></span></div><span style="color:#059669;font-weight:700;">Form Replied</span></div>' +
                '<div class="tf-row"><div><strong>Sample Tech #1088</strong> · Tampa, FL<br/><span class="tf-tag">Structured Cabling</span><span class="tf-tag">Cisco</span></div><span style="color:var(--bb-royal);font-weight:700;">Verified</span></div>' +
              '</div>' +
              '<div id="tfZoneForm" style="padding:8px 10px;border-radius:9px;background:#F2F6FF;border:1px solid #D5E2FF;font-size:11.5px;">' +
                '<strong>Outreach Telemetry:</strong> 9 batches sent → 805 reached → 53 direct TechForce form responses · All opt-outs automatically excluded (734 clean calling list).' +
              '</div>' +
            '</div>' +
            '<div class="tf-jr" id="tfZoneJr">' +
              '<div>' +
                '<div style="font-family:var(--font-mono);font-size:10px;color:var(--bb-cyan);margin-bottom:8px;">ASK JR // AI RECRUITER</div>' +
                '<div class="tf-jr-bubble">"Find fiber techs in TX with OTDR gear who replied to our form."</div>' +
                '<div style="margin-top:8px;font-size:11.5px;color:#C8D7FA;">JR found <strong>14 verified matches</strong> with structured equipment tags and drafted 3 recruiter calendar holds.</div>' +
              '</div>' +
              '<div style="font-family:var(--font-mono);font-size:10px;color:#8CA3D9;border-top:1px solid rgba(255,255,255,0.14);padding-top:8px;">Plain-English search · Live in Prod</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    if (id === "bold-connect") {
      return (
        '<div class="app-summary"><strong>What it does:</strong> Bold Connect puts always-on AI voice agents on live phone lines — answering callers, logging structured IT Support Jira tickets, and updating live ops dashboards.</div>' +
        '<div class="kpi-strip">' +
          '<div class="kpi-card"><div class="kpi-num">24/7</div><div class="kpi-lbl">Retell AI voice lines</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">Cloud Run</div><div class="kpi-lbl">Production backend</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">Auto Jira</div><div class="kpi-lbl">IT service desk tickets</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">Live</div><div class="kpi-lbl">Vercel ops dashboards</div></div>' +
        '</div>' +
        '<div class="mockup-box">' +
          '<div class="mockup-bar"><span>Bold Connect // Live Voice-to-Jira Pipeline</span><button type="button" class="hs-btn active" id="bcPlayBtn">▶ Play Sample Call (Text Only)</button></div>' +
          '<div class="bc-flow">' +
            '<div class="bc-step active" data-step="0"><strong>1. Call Arrives</strong><br/>Business line rings into Retell AI.</div>' +
            '<div class="bc-step" data-step="1"><strong>2. AI Answers</strong><br/>Captures caller issue calmly.</div>' +
            '<div class="bc-step" data-step="2"><strong>3. Jira Ticket</strong><br/>Cloud Run logs IT ticket automatically.</div>' +
            '<div class="bc-step" data-step="3"><strong>4. Live Report</strong><br/>Vercel dashboard updates instantly.</div>' +
          '</div>' +
          '<div style="padding:0 12px 12px;">' +
            '<div class="transcript-box" id="bcTranscript">[Ready] Click "Play Sample Call (Text Only)" to watch a simulated IT support call route into Jira — no audio.</div>' +
          '</div>' +
        '</div>' +
        '<div class="quote-card"><strong>December Resilience:</strong> When a service outage tested operations in December, support, ops, and engineering rallied together to restore service and complete callbacks for affected callers.</div>'
      );
    }

    if (id === "agent-ops") {
      return (
        '<div class="app-summary"><strong>What it does:</strong> Our Agentic Operating System gives Bold Business 24/7 cloud agents on Grok Bot, encrypted credential vaults, and a shared internal Agent Ops repo so every proven skill can be reused.</div>' +
        '<div class="kpi-strip">' +
          '<div class="kpi-card"><div class="kpi-num">24/7</div><div class="kpi-lbl">Cloud Grok Bot ops</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">Vaults</div><div class="kpi-lbl">Encrypted credentials</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">Wiki</div><div class="kpi-lbl">Internal Agent Ops repo</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">Nov–Dec</div><div class="kpi-lbl">Enterprise Cursor trial</div></div>' +
        '</div>' +
        '<div class="hotspot-bar">' +
          '<button type="button" class="hs-btn active" data-tab="org">Agent Org Chart</button>' +
          '<button type="button" class="hs-btn" data-tab="code">Sanitized Code Peek (SKILL.md)</button>' +
        '</div>' +
        '<div class="mockup-box" id="opsOrgPanel">' +
          '<div class="mockup-bar"><span>Bold Business // Agent Fleet (Team-Level View)</span><span>Human-in-the-Loop Guardrails</span></div>' +
          '<div class="org-grid">' +
            '<div class="org-node core"><strong>Grok Bot Cloud Core (24/7)</strong><br/><span style="font-size:11px;color:var(--bb-cyan);">Encrypted Vaults · Shared Agent Ops Wiki · Approval Gates</span></div>' +
            '<div class="org-node"><strong>Executive Ops Agent</strong><br/>Always-on cloud briefings &amp; triage.</div>' +
            '<div class="org-node"><strong>TechForce JR</strong><br/>Plain-English recruiting &amp; Today brief.</div>' +
            '<div class="org-node"><strong>Bold Connect Voice</strong><br/>Retell AI calls + auto Jira tickets.</div>' +
            '<div class="org-node"><strong>Passion Struck Desk</strong><br/>Autonomous verified CRM lead engine.</div>' +
          '</div>' +
        '</div>' +
        '<div class="mockup-box" id="opsCodePanel" style="display:none;">' +
          '<div class="mockup-bar"><span>Sanitized Code Peek // How a Reusable Skill Is Defined</span><span>No Secrets · No IDs</span></div>' +
          '<pre class="code-peek"><span class="kw">---</span>\n' +
          '<span class="kw">name:</span> <span class="str">weekly-crm-lead-sync</span>\n' +
          '<span class="kw">description:</span> <span class="str">Verify net-new leads, block duplicates, and upload every Friday.</span>\n' +
          '<span class="kw">guardrails:</span>\n' +
          '  <span class="kw">deduplicate:</span> true\n' +
          '  <span class="kw">vault_credentials:</span> <span class="str">encrypted-only</span>\n' +
          '  <span class="kw">external_actions:</span> <span class="str">human-approval-required</span>\n' +
          '<span class="kw">schedule:</span> <span class="str">"Fridays 09:00 EST"</span>\n' +
          '<span class="kw">---</span>\n' +
          '# Workflow Steps\n' +
          '1. Pull verified prospects and cross-check existing CRM records.\n' +
          '2. Reject any duplicate or incomplete entry automatically.\n' +
          '3. Publish clean batch and post a summary report for the team.</pre>' +
        '</div>'
      );
    }

    if (id === "passion-struck") {
      return (
        '<div class="app-summary"><strong>What it does:</strong> Our autonomous lead agent researches, verifies, and delivers clean speaker leads straight into the Passion Struck Speakers CRM (Nutshell) with zero duplicates.</div>' +
        '<div class="kpi-strip">' +
          '<div class="kpi-card"><div class="kpi-num">195</div><div class="kpi-lbl">Batch 1 uploaded (W51)</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">151</div><div class="kpi-lbl">Batch 2 uploaded (W53)</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">346</div><div class="kpi-lbl">Total Dec leads in CRM</div></div>' +
          '<div class="kpi-card"><div class="kpi-num">0</div><div class="kpi-lbl">Duplicate records</div></div>' +
        '</div>' +
        '<div class="hotspot-bar">' +
          '<button type="button" class="hs-btn active" data-ps="b1">Nov Handover &amp; Service Order</button>' +
          '<button type="button" class="hs-btn" data-ps="b2">Dec Batches (346 Live)</button>' +
          '<button type="button" class="hs-btn" data-ps="jan">Jan 1 Queue (300 Verified)</button>' +
        '</div>' +
        '<div class="hs-explain" id="psExplain"><span>NOV MILESTONE:</span> Speaker Match Desk handed over Nov 11 and service order signed Nov 13 — turning an agentic workflow into a real client win.</div>' +
        '<div class="kanban-3">' +
          '<div class="kanban-col"><h4>Uploaded · Batch 1 (W51)</h4><div class="kanban-item"><strong>195 Net-New Leads</strong><br/>Live in Nutshell · 0 duplicates</div><div class="kanban-item">Sample Record: Leadership Conference · Verified</div></div>' +
          '<div class="kanban-col"><h4>Uploaded · Batch 2 (W53)</h4><div class="kanban-item"><strong>151 Net-New Leads</strong><br/>Live in Nutshell · 0 duplicates</div><div class="kanban-item">Sample Record: Executive Summit · Verified</div></div>' +
          '<div class="kanban-col"><h4>Queued for Jan 1 (Not Yet Uploaded)</h4><div class="kanban-item"><strong>300 Verified Leads Ready</strong><br/>Scheduled for autonomous Friday upload</div><div class="kanban-item">Client approved direct weekly Friday cadence (Dec 29)</div></div>' +
        '</div>'
      );
    }

    if (id === "craft-culture") {
      return (
        '<div class="app-summary"><strong>What it means:</strong> Technology shines brightest when it brings people joy — and when one teammate learns something creative, we turn it into a tool everyone can use.</div>' +
        '<div class="photo-wall">' +
          '<div class="polaroid">' +
            '<img src="assets/images/christmas-poster.jpg" alt="2026 Bold Business Interactive Holiday Card" />' +
            '<div style="margin-top:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<div><strong>2026 Interactive Holiday Card</strong><div style="font-size:12px;color:var(--ink-muted);">Turned into a reusable Grok Bot skill with a plain-English guide.</div></div>' +
              '<a class="hs-btn active" href="https://mnjbold.github.io/bold-business-christmas-2026/" target="_blank" rel="noopener" style="text-decoration:none;">Open Card ↗</a>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:12px;">' +
            '<div class="quote-card"><strong>How One Spark Became a Team Skill</strong><br/><br/>When a teammate admired the interactive holiday card and wished for the technical skills to build something like it, the design was packaged into a reusable Grok Bot skill and plain-English guide so anyone on the team can create one.</div>' +
            '<div class="quote-card"><strong>8 Global Bold Business Hubs</strong><div class="hub-chips"><span class="hub-chip">New York</span><span class="hub-chip">Tampa</span><span class="hub-chip">Manila</span><span class="hub-chip">Bogota</span><span class="hub-chip">New Delhi</span><span class="hub-chip">Atlanta</span><span class="hub-chip">Dallas</span><span class="hub-chip">Raleigh</span></div></div>' +
          '</div>' +
        '</div>'
      );
    }

    if (id === "roadmap") {
      return (
        '<div class="app-summary"><strong>Where we&rsquo;re heading:</strong> We enter 2027 with leadership-approved pilots and a clear plan to expand agentic-first operations across every department.</div>' +
        '<div class="kanban-3">' +
          '<div class="kanban-col"><h4>Approved &amp; Launching</h4>' +
            '<div class="kanban-item"><strong>Maven ABM Pilot</strong><br/>Approved Dec 29 on Google Cloud — deep Account-Based Management focus on 3–5 flagship accounts.</div>' +
            '<div class="kanban-item"><strong>Autonomous Friday CRM Sync</strong><br/>Weekly Passion Struck verified lead uploads starting Jan 1.</div>' +
          '</div>' +
          '<div class="kanban-col"><h4>Expanding Across Teams</h4>' +
            '<div class="kanban-item"><strong>IT, HR &amp; Finance</strong><br/>Bringing agentic-first workflows to lift recurring busywork off operational teams.</div>' +
            '<div class="kanban-item"><strong>Shared Skills Library</strong><br/>Growing our internal Agent Ops repo so every win is reusable.</div>' +
          '</div>' +
          '<div class="kanban-col"><h4>2027 Platform Vision</h4>' +
            '<div class="kanban-item"><strong>Company Knowledge Base</strong><br/>A privacy-first "second brain" so answers flow cleanly to the right teams.</div>' +
            '<div class="kanban-item"><strong>Reimagined Agentic CRM</strong><br/>Agents handle unstructured capture while people focus on client relationships.</div>' +
          '</div>' +
        '</div>'
      );
    }

    if (id === "notepad") {
      return (
        '<pre class="code-peek">BOLD OS — 2026 EDITION // RELEASE NOTES (v2026.12.31)\n' +
        '====================================================\n' +
        '+ Upgraded team AI adoption from 4–5 explorers to 28–30 daily builders.\n' +
        '+ Shipped TechForce Today Brief, Ask JR, and structured skills/equipment tagging.\n' +
        '+ Delivered 9 mass-outreach batches (805 techs reached, 53 form replies, 734 clean list).\n' +
        '+ Launched Bold Connect live Retell AI voice + Cloud Run + auto Jira IT tickets.\n' +
        '+ Moved executive agent ops to 24/7 cloud Grok Bot with encrypted vaults.\n' +
        '+ Published 346 net-new verified leads into Passion Struck Nutshell (0 duplicates).\n' +
        '+ Packaged our 2026 Holiday Card into a reusable team skill.\n' +
        '+ Greenlit Maven ABM pilot on Google Cloud for 2027.\n\n' +
        'Archive note: Previous Museum edition remains available at /museum/.</pre>'
      );
    }

    if (id === "recycle-bin") {
      return (
        '<div class="app-summary"><strong>2026 Recycle Bin:</strong> Things Bold Business left behind this year.</div>' +
        '<div class="kpi-strip">' +
          '<div class="kpi-card"><div class="kpi-num" style="font-size:16px;">Manual Data Entry</div><div class="kpi-lbl">Deleted in 2026 · Replaced by agents</div></div>' +
          '<div class="kpi-card"><div class="kpi-num" style="font-size:16px;">Duplicate CRM Leads</div><div class="kpi-lbl">Deleted in 2026 · 0 duplicates in 346 uploaded</div></div>' +
          '<div class="kpi-card"><div class="kpi-num" style="font-size:16px;">Unstructured Notes</div><div class="kpi-lbl">Deleted in 2026 · Replaced by structured tags</div></div>' +
          '<div class="kpi-card"><div class="kpi-num" style="font-size:16px;">Manual Call Tickets</div><div class="kpi-lbl">Deleted in 2026 · Auto-logged to Jira</div></div>' +
        '</div>' +
        '<button type="button" class="hs-btn active" id="emptyBinBtn">Empty Recycle Bin Forever</button>' +
        '<div id="binMsg" style="margin-top:10px;font-family:var(--font-mono);font-size:12px;color:#059669;"></div>'
      );
    }

    return "";
  }

  function wireAppInteractions(id, win) {
    if (id === "welcome") {
      updatePassport();
    }

    if (id === "ai-adoption") {
      const dotsEl = win.querySelector("#adoptDots");
      for (let i = 0; i < 30; i++) {
        const d = document.createElement("div");
        d.className = "adopt-dot" + (i < 29 ? " on" : "");
        d.textContent = String(i + 1);
        dotsEl.appendChild(d);
      }
      win.querySelectorAll("[data-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playClickSfx(720);
          win.querySelectorAll("[data-mode]").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          const count = btn.dataset.mode === "before" ? 5 : 29;
          dotsEl.querySelectorAll(".adopt-dot").forEach((el, idx) => el.classList.toggle("on", idx < count));
        });
      });
    }

    if (id === "techforce") {
      const exp = win.querySelector("#tfExplain");
      const zones = {
        today: { el: win.querySelector("#tfZoneToday"), txt: "<span>TODAY BRIEF:</span> Surfaces top unfilled roles, fresh form replies, and suggested follow-ups the moment a recruiter logs in." },
        jr:    { el: win.querySelector("#tfZoneJr"),    txt: "<span>ASK JR:</span> Recruiters ask for candidates in plain English — JR filters the Virtual Bench and suggests calendar holds." },
        tags:  { el: win.querySelector("#tfZoneTags"),  txt: "<span>EQUIPMENT &amp; SKILLS TAGS:</span> Structured tags went live in production so recruiters find exact certifications and gear instantly." },
        form:  { el: win.querySelector("#tfZoneForm"),  txt: "<span>OUTREACH &amp; IN-APP FORM:</span> 9 batches reached 805 techs, collected 53 direct TechForce form replies, and kept all opt-outs excluded (734 clean calling list)." }
      };
      win.querySelectorAll("[data-hs]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playClickSfx(740);
          win.querySelectorAll("[data-hs]").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          Object.values(zones).forEach(z => z.el && z.el.classList.remove("highlight-ring"));
          const z = zones[btn.dataset.hs];
          if (z) {
            if (z.el) z.el.classList.add("highlight-ring");
            exp.innerHTML = z.txt;
          }
        });
      });
    }

    if (id === "bold-connect") {
      const playBtn = win.querySelector("#bcPlayBtn");
      const box = win.querySelector("#bcTranscript");
      const steps = win.querySelectorAll(".bc-step");
      const LINES = [
        [0, "00:01  [CALLER]    Hi, I'm locked out of my VPN before a client call."],
        [1, "00:04  [BOLD AI]   I can help right away. Let me verify your account and log a priority IT ticket."],
        [2, "00:09  [CLOUD RUN] Webhook triggered -> Created Jira Ticket #IT-4092 (Priority: High)."],
        [3, "00:12  [VERCEL]    Live ops dashboard updated · Callback confirmation queued."]
      ];
      let timers = [];
      playBtn.addEventListener("click", () => {
        playClickSfx(760);
        timers.forEach(clearTimeout);
        timers = [];
        box.textContent = "";
        LINES.forEach(([st, line], idx) => {
          timers.push(setTimeout(() => {
            steps.forEach((s, i) => s.classList.toggle("active", i === st));
            box.textContent += (idx > 0 ? "\n" : "") + line;
          }, idx * 750));
        });
      });
    }

    if (id === "agent-ops") {
      const orgP = win.querySelector("#opsOrgPanel");
      const codeP = win.querySelector("#opsCodePanel");
      win.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playClickSfx(700);
          win.querySelectorAll("[data-tab]").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          const isOrg = btn.dataset.tab === "org";
          orgP.style.display = isOrg ? "block" : "none";
          codeP.style.display = isOrg ? "none" : "block";
        });
      });
    }

    if (id === "passion-struck") {
      const exp = win.querySelector("#psExplain");
      const MAP = {
        b1:  "<span>NOV MILESTONE:</span> Speaker Match Desk handed over Nov 11 and service order signed Nov 13 — turning an agentic workflow into a real client win.",
        b2:  "<span>DEC BATCHES LIVE:</span> 195 net-new leads in Batch 1 (W51) + 151 in Batch 2 (W53) = 346 verified leads uploaded to Nutshell with 0 duplicates.",
        jan: "<span>QUEUED FOR JAN 1:</span> 300 additional leads are verified and ready (not yet uploaded) for the client-approved autonomous weekly Friday cadence."
      };
      win.querySelectorAll("[data-ps]").forEach((btn) => {
        btn.addEventListener("click", () => {
          playClickSfx(740);
          win.querySelectorAll("[data-ps]").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          exp.innerHTML = MAP[btn.dataset.ps] || "";
        });
      });
    }

    if (id === "recycle-bin") {
      win.querySelector("#emptyBinBtn").addEventListener("click", () => {
        playClickSfx(880);
        win.querySelector("#binMsg").textContent = "✓ Recycle Bin emptied — here's to a calmer, sharper 2027!";
      });
    }
  }

  // ============================================================
  // 5. WISHES.EXE — FIREWORKS + 30 TEAM WISHES + FINALE MUSIC ONLY
  // ============================================================
  const wishesOverlay = document.getElementById("wishesOverlay");
  const wishesCloseBtn = document.getElementById("wishesCloseBtn");
  const wishesMuteBtn = document.getElementById("wishesMuteBtn");
  const wishesAllBtn = document.getElementById("wishesAllBtn");
  const lights30Grid = document.getElementById("lights30Grid");
  const wishActivePanel = document.getElementById("wishActivePanel");
  const wishActiveTitle = document.getElementById("wishActiveTitle");
  const wishActiveBody = document.getElementById("wishActiveBody");
  const wishActiveMetric = document.getElementById("wishActiveMetric");
  const finaleAudio = document.getElementById("finaleAudio");
  const fwCanvas = document.getElementById("fireworksCanvas");
  const fwCtx = fwCanvas.getContext("2d");

  finaleAudio.src = FINALE_MUSIC_CONFIG.src;

  const TEAM_WISHES = (window.LEVEL30_DATA && window.LEVEL30_DATA.TEAM_WISHES) || [];
  let fwActive = false;
  let fwParticles = [];
  let fwInterval = null;
  let fadeTimer = null;

  function resizeFw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fwCanvas.width = Math.round(window.innerWidth * dpr);
    fwCanvas.height = Math.round(window.innerHeight * dpr);
    fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeFw);
  resizeFw();

  const FW_COLORS = ["#06E5EC", "#F5D06F", "#FF3D9A", "#FF9F43", "#60A5FA", "#FFFFFF"];
  function launchFirework(x, y) {
    const cx = x != null ? x : (window.innerWidth * (0.15 + Math.random() * 0.7));
    const cy = y != null ? y : (window.innerHeight * (0.12 + Math.random() * 0.42));
    const col = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    for (let i = 0; i < 36; i++) {
      const a = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.2;
      const sp = 1.6 + Math.random() * 4.8;
      fwParticles.push({
        x: cx, y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        decay: 0.015 + Math.random() * 0.012,
        r: 2 + Math.random() * 2.5,
        col: i % 4 === 0 ? "#FFFFFF" : col
      });
    }
  }

  function drawFireworks() {
    if (!fwActive) return;
    requestAnimationFrame(drawFireworks);
    fwCtx.fillStyle = "rgba(4, 9, 32, 0.22)";
    fwCtx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.055;
      p.vx *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) { fwParticles.splice(i, 1); continue; }
      fwCtx.save();
      fwCtx.globalAlpha = p.life;
      fwCtx.fillStyle = p.col;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      fwCtx.fill();
      fwCtx.restore();
    }
  }

  // Build 30 interactive lights from assets/level30-data.js
  TEAM_WISHES.forEach((w, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "wish-light-btn";
    b.innerHTML =
      '<div style="font-family:var(--font-mono);font-size:10px;color:var(--bb-cyan);">' + w.badge + '</div>' +
      '<div style="font-family:var(--font-display);font-weight:700;font-size:13px;margin-top:3px;">' + w.group + '</div>';
    b.addEventListener("click", (e) => {
      b.classList.add("lit");
      wishActiveTitle.textContent = w.badge + " — " + w.group;
      wishActiveBody.textContent = w.wish;
      wishActiveMetric.textContent = w.metric;
      wishActivePanel.classList.add("visible");
      launchFirework(e.clientX, e.clientY);
    });
    lights30Grid.appendChild(b);
  });

  function startFinaleMusic() {
    clearInterval(fadeTimer);
    finaleAudio.muted = false;
    wishesMuteBtn.textContent = "Music: On";
    try { finaleAudio.currentTime = FINALE_MUSIC_CONFIG.startSec; } catch (e) {}
    finaleAudio.volume = 0.05;
    const p = finaleAudio.play();
    if (p && p.catch) p.catch(() => {});
    const step = 0.95 / (FINALE_MUSIC_CONFIG.fadeInSec * 20);
    fadeTimer = setInterval(() => {
      finaleAudio.volume = Math.min(0.85, finaleAudio.volume + step);
      if (finaleAudio.volume >= 0.85) clearInterval(fadeTimer);
    }, 50);
  }

  finaleAudio.addEventListener("timeupdate", () => {
    if (finaleAudio.currentTime >= FINALE_MUSIC_CONFIG.endSec - 0.2) {
      finaleAudio.currentTime = FINALE_MUSIC_CONFIG.startSec;
    }
  });

  function openWishesFinale() {
    wishesOverlay.classList.add("open");
    fwActive = true;
    resizeFw();
    launchFirework();
    setTimeout(() => launchFirework(), 350);
    setTimeout(() => launchFirework(), 700);
    clearInterval(fwInterval);
    fwInterval = setInterval(() => launchFirework(), 1300);
    requestAnimationFrame(drawFireworks);
    startFinaleMusic();
  }

  function closeWishesFinale() {
    wishesOverlay.classList.remove("open");
    fwActive = false;
    clearInterval(fwInterval);
    clearInterval(fadeTimer);
    finaleAudio.pause();
  }

  wishesCloseBtn.addEventListener("click", closeWishesFinale);
  wishesMuteBtn.addEventListener("click", () => {
    finaleAudio.muted = !finaleAudio.muted;
    wishesMuteBtn.textContent = finaleAudio.muted ? "Music: Muted" : "Music: On";
  });
  wishesAllBtn.addEventListener("click", () => {
    lights30Grid.querySelectorAll(".wish-light-btn").forEach(b => b.classList.add("lit"));
    for (let i = 0; i < 4; i++) setTimeout(() => launchFirework(), i * 180);
    if (TEAM_WISHES[29]) {
      wishActiveTitle.textContent = TEAM_WISHES[29].badge + " — " + TEAM_WISHES[29].group;
      wishActiveBody.textContent = TEAM_WISHES[29].wish;
      wishActiveMetric.textContent = "All 30 Team Lights Lit · Happy 2027!";
      wishActivePanel.classList.add("visible");
    }
  });

  // Expose helper for QA
  window.BoldOS = { openApp, finishBoot, closeWishesFinale, FINALE_MUSIC_CONFIG };
  updatePassport();
})();
