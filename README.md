# Affirmations & Limiting Beliefs App: Brainstorm

A daily companion that helps me find limiting beliefs, swap them for better ones, and build real evidence until the new beliefs feel true.

My starting beliefs and their ratings are in [`data/beliefs.json`](data/beliefs.json). The number next to each one is **believability**: how true it feels right now, from 0 to 10.

---

## 1. What my own list already shows

- **One root belief drives most of the others:** *"I have to earn love and worth, and I owe something back."* My two lowest scores (both 0) are the direct opposite of it: "I'm already enough, with nothing to earn" and "I'm open to receiving without owing." Many other affirmations grow from the same root:
  - "Rejection isn't a judgment of my worth"
  - "Letting her give to me is a gift to her too"
  - "Love doesn't need a scoreboard"
  - "I don't need to perform or fix anyone"
  - "I am safe to be seen"
- **My highest score is 7:** "Love is already inside me." That proves my mind can accept a version of the root belief, so it's a bridge I can build on.
- **The app should treat beliefs as a tree, not a flat list.** Raising the root belief should lift everything under it.

---

## 2. Core features

### A. Daily ritual (morning and night, about 5 minutes)
**Morning**
1. Show 3 to 5 affirmations, not all 18. Pick the ones with the lowest believability plus anything that fits today, like a date or a sales call.
2. Read each one slowly with a 10-second "picture it" timer.
3. Choose **one action** to back up one affirmation today.

**Night**
1. Did I do the action? (yes/no)
2. **Evidence:** "What happened today that proves one of these is true?"
3. Re-rate one or two beliefs from 0 to 10.

### B. Believability tracker
- Rate each belief from 0 to 10 over time, with a small chart for each one.
- **Graduation:** once a belief stays at 8 or higher for two weeks, it moves to a "Graduated" shelf and gets reviewed monthly instead of daily.
- Count kept promises ("12 promises kept this week"). This is direct evidence for *"I keep promises to myself, and that's where my confidence comes from."*

### C. Evidence journal (probably the most important feature)
Repeating words helps a little. Collecting proof helps far more.
- Each belief has its own list of evidence: moments it was true.
- On low-score days, the app shows my own past evidence: *"On March 3rd she offered to pay and you let her. It felt good."*

### D. Bridge beliefs (for anything scored 0 to 3)
Going straight to "I'm already enough" when it feels like a 0 can feel like lying to myself. The AI creates steps in between:
1. "I'm willing to consider that I might be enough."
2. "I'm learning that my worth isn't a transaction."
3. "More and more, I let good things in without keeping score."
4. "I'm already enough as I am."

I work on the step I can believe at 4 or higher, then move up.

---

## 3. AI features

### E. Limiting-belief finder (guided conversation)
I describe a moment where I felt stuck or bad. The AI asks questions one at a time, CBT-style:
- What were you telling yourself in that moment?
- What are you afraid it says about you?
- Where did you first learn this? Who taught you?
- What's the evidence for it? Against it?
- What has believing it cost you?
- What would you rather believe? (The AI drafts 3 options, and I pick or edit one.)

It saves the result as **limiting belief → new belief → bridge steps → first action**.

### F. AI suggests new beliefs to work on
- **From my goals:** I set goals (a loving family, great money from meaningful work, social ease, self-discipline). The AI suggests limiting beliefs that commonly block each goal, and I mark which ones feel true. Examples:
  - Sales: "Asking for money is pushy." / "If they say no, I failed."
  - Dating: "I have to be impressive to be chosen." / "If I need something, I'm too much."
  - Discipline: "I'll start when I feel ready."
- **From my journal:** every week the AI reads my night check-ins and points out patterns: *"You wrote 'I should have…' 6 times this week. Want to look at the belief behind that?"*
- **From my own words:** if I write something like "she'll leave if I'm not useful," it flags the belief and offers to run the finder (E).

### G. Affirmation rewriter
Paste a rough version and it returns one in first person, present tense, positive wording, with a small action attached. It also fixes half-finished lines (like "I build a loving…").

### H. In-the-moment mode (SOS cards)
Before or after a hard moment, pick a situation:
- **Before a date:** the "I can take my time" and "safe to be seen" cards, plus one curiosity question to ask.
- **Before a sales call:** "People feel better after talking to me…" and a reminder to listen first.
- **After a rejection:** a 2-minute debrief. What information did I get? What did I do well? What will I try next time? This turns "Rejection is information" into a habit.
- **When self-talk turns harsh:** "I am enough right now, and I'm still growing," then pick the smallest next step.

### I. Weekly review
The AI summarizes my week: ratings that went up, evidence I logged, promises kept. It then suggests one belief to graduate, one to focus on, and one new one to try.

---

## 4. Nice extras
- **My own voice:** record my affirmations and play them back in the morning or before sleep. There could also be a text-to-speech option.
- **Reminders** at set times, plus a home-screen widget showing today's single affirmation.
- **Streaks with grace:** missing a day doesn't reset to zero, because "showing up imperfectly is how mastery is built."
- **Future-self letter:** the AI helps me write a letter from "the man who already lives my dream life," and the app shows it once a week.
- **Private by default:** the journal stays on my device, and only what I choose is sent to the AI.

---

## 5. Suggested build order

| Phase | What I get |
|---|---|
| **1. MVP** | Belief list (from `data/beliefs.json`), morning/night ritual, 0–10 ratings, evidence journal. Works offline as a phone-installable web app. |
| **2. AI** | Affirmation rewriter, bridge beliefs, limiting-belief finder conversation. |
| **3. Smart** | Weekly review, goal-based suggestions, SOS cards, pattern detection. |
| **4. Polish** | Voice recordings, reminders and widget, charts, graduation shelf. |

**Tech idea:** a mobile-friendly web app that installs to the phone's home screen (no app store needed), data saved on the phone, and the Claude API for the AI features. It could become a native app later if needed.
