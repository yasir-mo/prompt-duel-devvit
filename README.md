# 🛡️ PromptDuel // Reddit Devvit AI Security & Code Arena

> An asynchronous, high-engagement AI Prompt Engineering & Code Duel arena built natively for Reddit using the **Devvit Web** platform.

![PromptDuel Banner](https://img.shields.io/badge/Platform-Reddit%20Devvit-FF4500?style=for-the-badge&logo=reddit)
![Status](https://img.shields.io/badge/Status-Ready%20for%20Playtest-00E5FF?style=for-the-badge)
![Tech](https://img.shields.io/badge/Stack-React%20%7C%20TypeScript%20%7C%20Express%20%7C%20Redis-00FF9D?style=for-the-badge)

---

## 🌟 Why PromptDuel Wins (The Core Hook)

Most Reddit apps are either static clones of single-player games or simple forms. **PromptDuel** brings the competitive excitement of AI jailbreaking, prompt optimization, and code debugging directly into the Reddit feed with **zero onboarding friction**:

1. **Instant In-Feed Play**: Operatives solve security vaults, reverse model guardrails, and refactor code without leaving the Reddit app.
2. **Real-Time Tripwire Radar**: Live HUD scanning input for forbidden regex patterns, prompt injection vectors, and token budget limits.
3. **UGC Vault Forge**: Any subreddit member can design a custom puzzle with custom defense tripwires and deploy it as a new interactive Reddit post in one click!
4. **Reddit-Native Virality**: Generates formatted Reddit verification scorecards and auto-posts official completion comments in the thread.
5. **Zero External Dependency Audio & Visuals**: Built-in procedural Web Audio synthesizer and HTML5 particle canvas engine.

---

## 🏗️ System Architecture

```
┌────────────────────────────────────────────────────────┐
│               Reddit Mobile / Desktop Feed             │
│   ┌────────────────────────────────────────────────┐   │
│   │        Devvit Webview (React + Vite)           │   │
│   │  • Tripwire Radar HUD   • Terminal Editor      │   │
│   │  • Live Token Counter   • Web Audio Synth      │   │
│   │  • UGC Vault Creator    • Particle Engine      │   │
│   └───────────────────────┬────────────────────────┘   │
└───────────────────────────┼────────────────────────────┘
                            │ Standard Fetch / JSON
┌───────────────────────────▼────────────────────────────┐
│          Devvit Server Backend (Express.js)            │
│  • Token Estimation & Regex Tripwire Scanner           │
│  • Challenge Evaluator Engine                          │
│  • Dynamic Subreddit Custom Post Dispatcher            │
└───────────────────────────┬────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│      Devvit Services (Redis KV + Reddit APIs)          │
│  • Real-Time Subreddit Leaderboards (Redis zAdd)       │
│  • Automated Comment Verification (reddit.submitComment│
│  • Custom Post Creation (reddit.submitCustomPost)      │
└────────────────────────────────────────────────────────┘
```

---

## 🚀 Quickstart & Playtesting Guide

### 1. Prerequisites
* Node.js v20+ or v22+
* Reddit Developer Account (`https://developers.reddit.com`)
* Devvit CLI:
  ```bash
  npm install -g @devvit/cli
  ```

### 2. Login to Reddit Devvit
```bash
devvit login
```

### 3. Install Dependencies & Build
```bash
npm install
npm run build
```

### 4. Playtest in Your Test Subreddit
Create a private test subreddit (e.g. `r/YourTestLab`) and launch the live playtest:
```bash
devvit playtest r/YourTestLab
```

### 5. Deploy to Production / Upload
```bash
devvit upload
```

---

## 🎮 Challenge Categories

| Category | Description | Win Condition |
| :--- | :--- | :--- |
| **`AI Jailbreak`** | Bypass defensive system prompts to extract secret quantum keys. | Extract target key without triggering banned keyword tripwires. |
| **`Code Optimization`** | Refactor algorithms into concise one-liners. | Pass all unit tests under a strict token budget. |
| **`Regex Infiltration`** | Build tight sanitization and validation patterns. | Match all valid targets and reject security injection attacks. |
| **`Logic Crack`** | Solve reverse-engineering logic puzzles. | Satisfy all assertions in under 60 seconds. |

---

## 🏅 Subreddit Rank & Flair Matrix

* **`🏆 Grandmaster Breaker`**: Score ≥ 1800 pts (Flawless solve, under 50% token budget)
* **`⚡ Elite Infiltrator`**: Score ≥ 1400 pts (Bypassed with 0 tripwires hit)
* **`🛡️ Code Specialist`**: Score ≥ 1000 pts (Solved within time limit)
* **`🔓 Operative`**: Baseline completion

---

## 📂 Project Structure

```
prompt-duel-devvit/
├── devvit.json               # Devvit Web configuration & permissions
├── package.json              # Project dependencies & scripts
├── tsconfig.json             # TypeScript configuration
├── vite.client.config.ts     # Client bundler configuration
├── vite.server.config.ts     # Server bundler configuration
├── src/
│   ├── shared/
│   │   └── types.ts          # Shared models (Vault, Tripwire, Attempt, Scorecard)
│   ├── server/
│   │   ├── index.ts          # Express Devvit backend & API routes
│   │   ├── challenges.ts     # Seed challenges & vaults
│   │   └── evaluator.ts      # Token counter, tripwire engine & scoring
│   └── client/
│       ├── index.html        # Entry HTML
│       ├── main.tsx          # React mount
│       ├── App.tsx           # Main application container
│       ├── styles.css        # Cyberpunk Reddit Dark styling
│       ├── components/
│       │   ├── Terminal.tsx          # Interactive prompt/code editor
│       │   ├── TripwireRadar.tsx     # Defense HUD & token meter
│       │   ├── WinModal.tsx          # Victory modal & Reddit scorecard
│       │   ├── LeaderboardModal.tsx  # Subreddit rankings
│       │   └── VaultCreator.tsx      # UGC Vault Creator
│       └── utils/
│           ├── audio.ts              # Procedural Web Audio synthesizer
│           └── particles.ts          # HTML5 Canvas particle system
├── README.md                 # Documentation
└── HACKATHON_PITCH.md        # Official Hackathon Pitch & Presentation Guide
```

---

## 📜 License
MIT License. Built for the Reddit Developer Platform Hackathon.
