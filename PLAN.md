# Build Plan: Affirmations & Limiting Beliefs App

This is the step-by-step plan for building the app described in [`README.md`](README.md). Each phase ends with something usable on my phone.

---

## 1. Key decisions

| Decision | Choice | Why |
|---|---|---|
| **Type of app** | A **web app that installs to the phone's home screen** (a "PWA"). It opens full-screen and works offline. | No app store, no Mac or Xcode needed, works on iPhone and Android, and it's free to host. It can be tested completely in the cloud. |
| **Code** | React + TypeScript, built with Vite, styled with Tailwind | Common, well-supported tools. The logic can be reused if I ever go native. |
| **Where my data lives** | On the phone (IndexedDB, via the Dexie library), with an **Export / Import backup** button | Private by default, matching the review lesson. A backup file protects against losing data if the phone clears it. |
| **AI** | Claude API (`claude-haiku-5-5`), called from a small server function so the API key never sits on the phone | Fast and very cheap, and it's enough for short coaching chats and rewrites. The key stays secret, and the model can be swapped later in one place. |
| **Hosting** | Vercel (free tier): the app plus its server functions | I've used it before for the old bot. One `git push` deploys it. |
| **Protection** | A private passcode that the AI server functions check | Without it, anyone who finds the URL could run up my AI bill. |

**Later, only if needed:** a native app built with Expo (React Native) for a **home-screen widget** and **reminders that play my own voice**. A web app can't do either of those well. Decide after using phases 1–3 for a few weeks.

---

## 2. How it fits together

```
Phone (home-screen web app)
 ├─ Screens: Today · Beliefs · Journal · Coach · Settings
 ├─ Local database: beliefs, ratings, evidence, plans, check-ins, values writing
 └─ Calls /api/ai/* with the passcode ──► Vercel server function
                                            └─► Claude API (key stored on Vercel)
```

Only the text I choose goes to the AI, such as the belief I'm working on or a journal entry I tap "analyze" on. Nothing is sent automatically.

---

## 3. Data model (what the app stores)

| Item | Fields |
|---|---|
| **Belief** | text, the limiting belief it replaces, theme (worth / receiving / love / social / money / discipline / identity), `parentId` (for the belief tree), status (bridge / active / graduated), current bridge step |
| **Bridge step** | belief, order (1–4), text |
| **Rating** | belief, date, score from 0 to 10 |
| **If-then plan** | belief, "If…", "then I'll…", the date it's for, outcome (yes / partly / no) |
| **Evidence** | belief, date, what happened |
| **Check-in** | date, morning or night, obstacle named, self-compassion note |
| **Values entry** | date, value, text |
| **Settings** | my name (for "you"/name self-talk), reminder times, passcode |

The first launch loads `data/beliefs.json` (my 2 core beliefs plus 18 affirmations).

### Rules the app follows (from the research)
- **Status comes from the latest rating:**
  - **0–3 → bridge:** show the bridge step, not the full statement.
  - **4–7 → active:** use the full statement with an if-then plan.
  - **8+ for 60 days → graduated:** review monthly. 60 days is close to the 66-day habit average.
- **Morning pick (up to 5):**
  1. Beliefs that match today's tags (date, sales call…).
  2. The lowest-rated active beliefs.
  3. At least one from the root theme (worth or receiving).
  4. Skip anything shown yesterday when possible.
- **Streaks:** count days I showed up in the last 7 or 30. Missing one day never resets anything.

---

## 4. Screens

1. **Today**
   - Morning flow: today's beliefs, a 10-second "picture the steps" timer, name the obstacle, pick one if-then plan.
   - Night flow: did the plan happen, add evidence, re-rate, and a kindness prompt on hard days.
2. **Beliefs:** the belief tree grouped by theme, each with its score chart, bridge steps, evidence list and if-then plans. Add, edit and archive.
3. **Journal:** all evidence, check-ins and values writing on one timeline, with search.
4. **Coach (AI):** the limiting-belief finder, rewriter, bridge builder, suggestions and weekly review.
5. **SOS:** big buttons for "Before a date", "Before a sales call", "After a rejection" and "Harsh self-talk." These work offline.
6. **Settings:** name, reminder times, passcode, export/import backup, model choice.

---

## 5. Build phases

### Phase 1: Core app, no AI
- [x] Set up the project (Vite + React + TypeScript + Tailwind + PWA plugin).
- [x] Set up the local database and load `data/beliefs.json`.
- [x] Beliefs screen: list, detail, add, edit, rate from 0 to 10, and status rules.
- [x] Today screen: morning and night flows with if-then plans and evidence.
- [x] Journal screen.
- [x] SOS cards, using hand-written text with my name.
- [x] Export / import backup.
- [x] Deploy to Vercel and install on my phone.

**Done when:** I can do the morning and night routine on my phone every day, offline, and my data survives a restart.

### Phase 2: AI features
- [ ] Server functions: `/api/ai/rewrite`, `/api/ai/bridge`, `/api/ai/finder` (chat), `/api/ai/values-prompt`. Each checks the passcode.
- [ ] Bridge builder: for any belief rated 0–3, generate 4 steps that I can edit before saving.
- [ ] Rewriter: rough text in; out comes a present-tense version, a believability check and a suggested if-then plan.
- [ ] Limiting-belief finder: a chat that asks one question at a time and saves limiting belief → new belief → bridge steps → obstacle → if-then plan.
- [ ] Values writing prompts that look to the future, twice a week.
- [ ] Every AI suggestion needs my approval before it's saved.

**Done when:** I can turn a bad moment into a saved new belief with bridge steps and a plan in about 5 minutes.

### Phase 3: Smart features
- [ ] Weekly review: summarizes my ratings, evidence and plans kept, then suggests one belief to graduate, one to focus on and one new one.
- [ ] Goal-based suggestions: I enter my goals, and the AI lists common limiting beliefs for them. I tick the ones that feel true.
- [ ] Pattern spotting: I choose a week of journal text to analyze, and it flags repeated phrases like "I should have…".
- [ ] Charts: score over time for each belief, plus a promises-kept count.

### Phase 4: Reminders, voice and polish
- [ ] Own-voice recordings for each belief, with re-recording, played back during the morning flow.
- [ ] Push reminders at 2 times I choose. On iPhone this needs iOS 16.4+ with the app added to the home screen, plus a small scheduled job on Vercel.
- [ ] Graduation shelf and monthly review of graduated beliefs.
- [ ] Gentle wording pass: no guilt messages anywhere.

### Phase 5 (optional): Native app
- [ ] Move to Expo only if I want a home-screen widget or reminders that play my voice. Reuse the same logic and data format.

---

## 6. AI details

- **Model:** `claude-haiku-5-5` at $0.10 per million input tokens and $0.50 per million output tokens. Haiku has no automatic fallback model, so if a request is declined, the app shows a friendly message and lets me rephrase.
- **Effort:** `low` for rewrites and bridge steps, `medium` for the finder chat and weekly review.
- **Prompt rules:**
  - Write in first person, present tense, positive wording.
  - Match how believable the statement feels to my current score.
  - Ask one question at a time.
  - Use the self-compassion tone on hard days.
  - Never invent things I didn't say.
- **Safety:** the coach says it's a self-help tool, not therapy. If anything I write suggests a crisis or self-harm, it stops coaching and shows crisis resources.
- **Estimated cost:**
  - About 10 short AI calls a day (a few rewrites, one finder chat, occasional reviews).
  - Each call is about 3,000 tokens in and 500 out, roughly 2¢.
  - Each call costs well under a tenth of a cent.
  - **Total: well under $1 a month.**
  - If replies ever feel too shallow, switching to Sonnet 5.5 or Opus 5.5 is a one-line change.

---

## 7. Testing
- Automated tests for the rules: status from the rating, morning pick, streaks, backup round-trip.
- Browser tests of the morning and night flows on a phone-sized screen.
- AI functions tested with a few sample inputs before each release. They cost a fraction of a cent.

---

## 8. What I need to provide

1. ~~iPhone or Android?~~ **iPhone.** Reminders need iOS 16.4+ and the app added to the Home Screen. Always open it from the Home Screen icon, not Safari, so iOS keeps its data. Export a backup now and then.
2. **A Vercel account** connected to this GitHub repo. I already have one from the old bot.
3. **Shut down the old LINE bot** on Render / Vercel / Railway and turn off its LINE token.
4. **For phase 2:** an Anthropic API key from console.anthropic.com, added as `ANTHROPIC_API_KEY` in Vercel's project settings. Never paste it into chat or commit it.
5. **The app name and my first name** (used in SOS self-talk).
