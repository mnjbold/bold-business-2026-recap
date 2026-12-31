/* Level 30 & Museum of Bold Momentum — Data Module
 * Team-level only (no individual names).
 * To add optional first names later, add a `name` property to any entry in TEAM_WISHES.
 */
window.LEVEL30_DATA = {
  audioSrc: "../assets/audio/level-30.mp3",
  duration: 154.0,
  bpm: 155.95,
  beatPeriod: 0.3847,
  beatPhase: 0.0115,

  chapters: [
    { id: "intro",   label: "Intro",   title: "Boot Sequence",      start: 0,    end: 12.2 },
    { id: "verse1",  label: "Verse 1", title: "30 Lights Ignite",   start: 12.2, end: 38.0 },
    { id: "build1",  label: "Build 1", title: "Crossing the Line",  start: 38.0, end: 51.4 },
    { id: "drop1",   label: "Drop 1",  title: "Level 30 Unlocked",  start: 51.4, end: 76.1 },
    { id: "verse2",  label: "Verse 2", title: "Agentic Network",    start: 76.1, end: 101.5 },
    { id: "build2",  label: "Build 2", title: "A Brand New Day",    start: 101.5, end: 115.0 },
    { id: "drop2",   label: "Climax",  title: "Thirty Strong",      start: 115.0, end: 140.2 },
    { id: "outro",   label: "Outro",   title: "Next Chapter",       start: 140.2, end: 154.0 }
  ],

  lyrics: [
    { t: 1.8,  end: 3.8,  text: "[ Signal booting... ]", style: "hud" },
    { t: 3.9,  end: 6.0,  text: "Systems online.", style: "hud" },
    { t: 6.1,  end: 8.8,  text: "Leveling up.", style: "hud" },
    { t: 8.9,  end: 12.0, text: "Co-op mode engaged.", style: "hud-accent" },

    { t: 12.6, end: 15.8, text: "Four or five alone on the map", style: "verse" },
    { t: 15.9, end: 18.9, text: "Searching for the signal in the gap", style: "verse" },
    { t: 19.0, end: 25.4, text: "Now there's thirty lights on the grid", style: "highlight" },
    { t: 25.5, end: 28.8, text: "Doing what they said we never, never did", style: "verse" },
    { t: 28.9, end: 31.9, text: "Built a network from the ground", style: "verse" },
    { t: 32.0, end: 37.8, text: "Listen to that agentic sound", style: "highlight" },

    { t: 38.0, end: 40.9, text: "We're crossing the line", style: "build" },
    { t: 41.0, end: 43.9, text: "The spark and the sign", style: "build" },
    { t: 44.0, end: 47.6, text: "No more static in the stream", style: "build" },
    { t: 47.7, end: 51.3, text: "We are living the dream", style: "build-peak" },

    { t: 51.5, end: 55.6, text: "Twenty-eight, twenty-nine, THIRTY STRONG", style: "drop" },
    { t: 55.7, end: 58.3, text: "This is where we all belong", style: "drop-sub" },
    { t: 58.4, end: 61.8, text: "Native in the system, bold and free", style: "drop" },
    { t: 61.9, end: 65.0, text: "This is who we're meant to be", style: "drop-sub" },
    { t: 65.1, end: 70.6, text: "Unlock the next — it's LEVEL THIRTY", style: "drop" },
    { t: 70.7, end: 75.2, text: "Clean code flows, it's never dirty", style: "drop-sub" },
    { t: 75.3, end: 76.5, text: "GO!", style: "slam" },

    { t: 76.6, end: 79.9, text: "Better space and better lives ahead", style: "verse" },
    { t: 80.0, end: 83.6, text: "Just like the blueprint that we read", style: "verse" },
    { t: 83.7, end: 88.6, text: "MCP and Maven on the line", style: "highlight" },
    { t: 88.7, end: 92.6, text: "Everything is perfectly aligned", style: "verse" },
    { t: 92.7, end: 96.0, text: "Human in the loop to seal the deal", style: "highlight" },
    { t: 96.1, end: 101.4, text: "Turning abstract thought to what is real", style: "verse" },

    { t: 101.5, end: 105.5, text: "A brand new day is breaking through", style: "build" },
    { t: 105.6, end: 108.8, text: "For every single one of you", style: "build" },
    { t: 108.9, end: 112.0, text: "We wrote the code, we paved the way", style: "build" },
    { t: 112.1, end: 115.0, text: "And this is our triumphant day", style: "build-peak" },

    { t: 115.1, end: 119.2, text: "Twenty-eight, twenty-nine, THIRTY STRONG", style: "drop" },
    { t: 119.3, end: 122.4, text: "Native in the system, bold and free", style: "drop-sub" },
    { t: 122.5, end: 127.6, text: "Unlock the next — it's LEVEL THIRTY", style: "drop" },
    { t: 127.7, end: 131.6, text: "We are the future, we are the new", style: "climax" },
    { t: 131.7, end: 135.8, text: "LEVEL THIRTY, coming for you", style: "climax" },
    { t: 135.9, end: 140.5, text: "WE ARE...", style: "slam" },

    { t: 141.4, end: 145.4, text: "Level thirty.", style: "outro" },
    { t: 145.5, end: 148.8, text: "Next chapter awaits.", style: "outro-accent" },
    { t: 148.9, end: 151.6, text: "Ooh yeah...", style: "outro" },
    { t: 151.7, end: 153.8, text: "See you in 2027.", style: "outro-accent" }
  ],

  winCards: [
    { t: 115.2, end: 118.2, kicker: "EXHIBIT 01", stat: "28–30", label: "Daily AI Builders", sub: "Up from 4–5 early explorers" },
    { t: 118.3, end: 121.3, kicker: "EXHIBIT 02", stat: "805",   label: "Technicians Reached", sub: "9 TechForce outreach batches + Ask JR" },
    { t: 121.4, end: 124.4, kicker: "EXHIBIT 03", stat: "24/7",  label: "Bold Connect Voice", sub: "Retell AI + Cloud Run + Auto Jira" },
    { t: 124.5, end: 127.5, kicker: "EXHIBIT 04", stat: "100%",  label: "Cloud Agentic OS", sub: "Grok Bot + Vaults + Agent Ops Wiki" },
    { t: 127.6, end: 130.6, kicker: "EXHIBIT 05", stat: "346",   label: "Net-New CRM Leads", sub: "Zero duplicates · 300 ready for Jan 1" },
    { t: 130.7, end: 133.7, kicker: "EXHIBIT 06", stat: "1 → ALL", label: "Holiday Card to Skill", sub: "Creative joy turned into a team playbook" },
    { t: 133.8, end: 136.8, kicker: "EXHIBIT 07", stat: "2027",  label: "Maven ABM Approved", sub: "Every department going agentic-first" }
  ],

  /* 30 Distinct Team-Level Wishes (Zero Individual Names) */
  TEAM_WISHES: [
    { id: 1,  group: "The Day-One AI Explorers", badge: "LIGHT 01", wish: "To the first four or five folks who experimented when there was no playbook yet — thank you for lighting the spark that grew to thirty.", metric: "4–5 → 28–30 daily users" },
    { id: 2,  group: "The Daily AI Practitioners", badge: "LIGHT 02", wish: "To everyone who turned AI from a side curiosity into a daily craft — your curiosity raised the ceiling for all of Bold Business.", metric: "Daily operations" },
    { id: 3,  group: "The TechForce Recruiters", badge: "LIGHT 03", wish: "To the recruiters who trusted JR with real hiring workflows and gave honest feedback — you shaped an AI-native ATS that actually helps.", metric: "Ask JR & Today Brief" },
    { id: 4,  group: "The TechForce Engineering Crew", badge: "LIGHT 04", wish: "To the builders shipping structured skills tagging, Today briefs, and clean PRs week after week — clean code flows, it's never dirty.", metric: "Production ATS" },
    { id: 5,  group: "The Mass-Outreach Operators", badge: "LIGHT 05", wish: "To the team orchestrating nine outreach batches while honoring every single opt-out cleanly — precision and respect at scale.", metric: "805 techs reached" },
    { id: 6,  group: "The In-App Form & Data Stewards", badge: "LIGHT 06", wish: "To everyone keeping our technician records accurate and our 734-strong calling list spotless — clean data is our quiet superpower.", metric: "53 direct form replies" },
    { id: 7,  group: "The Bold Connect Voice Crew", badge: "LIGHT 07", wish: "To the voice-agent builders who took Bold Connect from April workshops to live Retell AI production — thank you for keeping every caller answered.", metric: "Live Retell AI voice" },
    { id: 8,  group: "The Cloud Run & Backend Architects", badge: "LIGHT 08", wish: "To the engineers keeping webhooks, Cloud Run services, and Vercel dashboards humming silently behind the scenes — you make magic look effortless.", metric: "Always-on infrastructure" },
    { id: 9,  group: "The IT Support Automators", badge: "LIGHT 09", wish: "To the team connecting live voice calls straight into structured Jira service desk tickets — turning chaos into calm queues.", metric: "Auto Jira ticketing" },
    { id: 10, group: "The December Outage Responders", badge: "LIGHT 10", wish: "To everyone across support, ops, and engineering who rallied during December's service test and completed every callback — true grit.", metric: "Cross-team resilience" },
    { id: 11, group: "The Cloud Agent Pioneers", badge: "LIGHT 11", wish: "To the leaders and builders who moved executive workflows onto 24/7 cloud Grok Bot — proving always-on agents work in the real world.", metric: "24/7 Cloud Operations" },
    { id: 12, group: "The Security & Vault Guardians", badge: "LIGHT 12", wish: "To the careful minds insisting on encrypted vaults, least privilege, and privacy-first guardrails — thank you for keeping our momentum safe.", metric: "Zero-trust credentials" },
    { id: 13, group: "The Agent Ops Wiki Authors", badge: "LIGHT 13", wish: "To everyone documenting skills, patterns, and playbooks in our internal repo and wiki — when you write it down, the whole team levels up.", metric: "Shared Agent Ops" },
    { id: 14, group: "The Enterprise Trial Builders", badge: "LIGHT 14", wish: "To the teammates who dove headfirst into our Nov–Dec Enterprise Cursor & agent trial — thank you for turning experiments into production workflows.", metric: "Nov–Dec Trial" },
    { id: 15, group: "The Speaker Match Desk Crew", badge: "LIGHT 15", wish: "To the crew who handed over the Passion Struck Speaker Match Desk with care and earned a signed service order in November — bravo.", metric: "Nov Client Handover" },
    { id: 16, group: "The Autonomous Lead-Engine Team", badge: "LIGHT 16", wish: "To the builders behind 346 verified net-new CRM leads with zero duplicates — earning client trust for autonomous Friday uploads.", metric: "346 leads · 0 dupes" },
    { id: 17, group: "The Verification & QA Hawks", badge: "LIGHT 17", wish: "To everyone who tests every edge case, checks every batch, and verifies 300 January leads before they ever touch a client CRM — thank you.", metric: "300 verified for Jan 1" },
    { id: 18, group: "The Creative Technologists", badge: "LIGHT 18", wish: "To the storytellers and designers who turned a holiday greeting into pure interactive joy — reminding us that craft matters.", metric: "2026 Holiday Card" },
    { id: 19, group: "The Skill-Sharing Mentors", badge: "LIGHT 19", wish: "To everyone who saw a teammate admire something cool and immediately turned it into a reusable skill with a plain-English guide — that is Bold.", metric: "Card → Team Skill" },
    { id: 20, group: "The Maven ABM Pilot Team", badge: "LIGHT 20", wish: "To the strategists and builders gearing up for our greenlit Maven pilot on Google Cloud — 2027's flagship accounts are in bold hands.", metric: "3–5 Flagship Accounts" },
    { id: 21, group: "The Client Success Champions", badge: "LIGHT 21", wish: "To the account and delivery leads who translate complex agentic tech into clear outcomes clients genuinely celebrate — thank you.", metric: "Client Trust" },
    { id: 22, group: "The Late-Night Sprint Teammates", badge: "LIGHT 22", wish: "To everyone who answered a late-night ping, reviewed a last-minute build, or cheered a teammate across time zones — we see you.", metric: "Global Co-op Mode" },
    { id: 23, group: "The US & Americas Hubs", badge: "LIGHT 23", wish: "To our teammates across New York, Tampa, Atlanta, Dallas, Raleigh, and Bogota — thank you for bringing heart and hustle every day.", metric: "Americas Hubs" },
    { id: 24, group: "The Manila & New Delhi Hubs", badge: "LIGHT 24", wish: "To our brilliant teammates in Manila and New Delhi — your energy, craft, and round-the-clock dedication keep Bold Business unstoppable.", metric: "APAC Hubs" },
    { id: 25, group: "The Human-in-the-Loop Reviewers", badge: "LIGHT 25", wish: "To everyone who brings judgment, empathy, and taste to every AI workflow — agents accelerate, but humans seal the deal.", metric: "Human in the Loop" },
    { id: 26, group: "The IT, HR & Finance Pioneers", badge: "LIGHT 26", wish: "To the operations, HR, IT, and finance teams stepping into agentic-first workflows for 2027 — here's to lighter busywork and calmer weeks.", metric: "2027 Expansion" },
    { id: 27, group: "The Knowledge Base Builders", badge: "LIGHT 27", wish: "To the architects laying the rails for our privacy-first company knowledge base and next-gen CRM — turning tribal knowledge into shared power.", metric: "2027 Blueprint" },
    { id: 28, group: "The Quiet Problem Solvers", badge: "LIGHT 28", wish: "To the teammates who spot a broken link, fix a blocker before anyone notices, and never ask for a spotlight — you hold the grid together.", metric: "Unsung Momentum" },
    { id: 29, group: "The Leadership & Vision Keepers", badge: "LIGHT 29", wish: "To the leaders who gave the team room to experiment, greenlit bold pilots, and backed an AI-native future — thank you for believing.", metric: "Bold Vision" },
    { id: 30, group: "Every Single Teammate — Level 30", badge: "LIGHT 30", wish: "To all thirty strong and everyone joining the journey in 2027: may the new year bring a sharper workspace, bigger wins, and a better life.", metric: "THIRTY STRONG" }
  ],

  curatorTracks: [
    { id: "foyer",      file: "assets/audio/00-foyer.mp3",          title: "Foyer: Museum of Bold Momentum",  caption: "Welcome to the Museum of Bold Momentum — Bold Business, 2026. Tap any exhibit to play, or let the studio curator guide you room by room." },
    { id: "exhibit-01", file: "assets/audio/01-ai-leap.mp3",        title: "Exhibit 01: The Daily AI Leap",   caption: "From 4–5 early explorers without a playbook to 28–30 daily AI builders across real company operations by December." },
    { id: "exhibit-02", file: "assets/audio/02-techforce.mp3",      title: "Exhibit 02: TechForce & JR",      caption: "Today brief, Ask JR plain-English recruiting, structured equipment/skills tagging, 9 outreach batches (805 techs), and 53 direct form replies." },
    { id: "exhibit-03", file: "assets/audio/03-bold-connect.mp3",   title: "Exhibit 03: Bold Connect Voice",  caption: "Live Retell AI voice agents on Cloud Run + Vercel dashboards, automated Jira IT tickets, and cross-team December resilience." },
    { id: "exhibit-04", file: "assets/audio/04-agentic-os.mp3",     title: "Exhibit 04: Our Agentic OS",      caption: "24/7 cloud executive agent on Grok Bot, encrypted vaults, internal Agent Ops repo & wiki, and Nov–Dec Enterprise trial." },
    { id: "exhibit-05", file: "assets/audio/05-passion-struck.mp3", title: "Exhibit 05: Passion Struck Win",  caption: "346 net-new verified leads in Nutshell with zero duplicates, 300 ready for Jan 1, and approved autonomous Friday uploads." },
    { id: "exhibit-06", file: "assets/audio/06-craft-culture.mp3",  title: "Exhibit 06: Craft & Culture",     caption: "Our interactive 2026 holiday card turned into a reusable Grok Bot skill with a plain-English guide so anyone can build." },
    { id: "exhibit-07", file: "assets/audio/07-horizon-2027.mp3",   title: "Exhibit 07: The 2027 Horizon",    caption: "Greenlit Maven ABM pilot on Google Cloud, IT/HR/Finance agentic-first expansion, privacy-first knowledge base, and next-gen CRM." },
    { id: "finale",     file: "assets/audio/08-finale.mp3",         title: "Finale: Closing Toast",           caption: "Thank you, Bold Business. Here is to 2027: a sharper workspace, lighter busywork, bigger client wins, and better lives." }
  ]
};
