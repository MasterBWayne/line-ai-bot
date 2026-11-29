# Affirmations & Limiting Beliefs App: Brainstorm

A daily companion that helps me find limiting beliefs, swap them for better ones, and build real evidence until the new beliefs feel true.

My starting beliefs and their ratings are in [`data/beliefs.json`](data/beliefs.json). The number next to each one is **believability**: how true it feels right now, from 0 to 10.

## Using the app

**Phase 1 is built:** beliefs with 0–10 ratings, morning and night routines with if-then plans, evidence journal, bridge steps, SOS cards, and backup. There's no AI yet.

### Put it online (one time, about 5 minutes)
1. Go to [vercel.com/new](https://vercel.com/new) and import the `line-ai-bot` GitHub repo.
2. Pick the branch `claude/affirmations-limiting-beliefs-app-kfwcnj`, or merge it into `main` first. Vercel detects Vite by itself: build command `npm run build`, output folder `dist`.
3. Click **Deploy**. You get a link like `https://your-app.vercel.app`.

### Install it on your iPhone
1. Open the link in **Safari**.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. Always open it from the Home Screen icon. That keeps your data safe, and it works offline.
4. Every so often: **Settings → Export backup**, and save the file to Files or iCloud Drive.

### For developers
```bash
npm install
npm run dev      # local dev server
npm test         # rules + database tests
npm run build    # production build in dist/
```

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

## 2. What the research says works

| Finding | What it means for the app |
|---|---|
| **Repeating a positive statement you don't believe can make you feel worse.** People with low self-esteem who repeated "I'm a lovable person" felt worse afterward. People with high self-esteem felt only slightly better. ([Wood, Perunovic & Lee, 2009](https://pubmed.ncbi.nlm.nih.gov/19493324/)) | My 0-rated beliefs should **not** be repeated as plain affirmations yet. Anything rated below 4 switches to **bridge beliefs**, **evidence collecting** and **values writing** until it rises. |
| **Writing about your values ("self-affirmation") has small but real effects** on well-being and behavior change across many studies ([health meta-analysis, 2015](https://pubmed.ncbi.nlm.nih.gov/25133846/); [well-being meta-analysis, 2025](https://pubmed.ncbi.nlm.nih.gov/41143765/)). Some famous classroom results did **not** hold up when repeated at scale ([large replication](https://pmc.ncbi.nlm.nih.gov/articles/PMC5403146)). | Add a short **values writing** exercise: why something I care about (family, honesty, helping people) matters to me. Expect a modest boost, not magic. |
| **Thinking about your values *in the future* lights up the brain's self and reward areas more strongly** ([Cascio et al., 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4814782)). | Prompts should look forward: *"How will honesty show up in the family you're building?"* |
| **If-then plans ("If X happens, then I'll do Y") have a medium-to-large effect on reaching goals** (d = 0.65 across 94 studies) ([Gollwitzer & Sheeran, 2006](https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f)). | This is the strongest evidence I found. **Every affirmation gets an if-then plan**, e.g. *"If I unlock my phone in the morning, then I do my ONE thing first."* |
| **Daydreaming only about the happy outcome lowers energy and effort** ([Kappes & Oettingen, 2011](https://www.psy.uni-hamburg.de/arbeitsbereiche/paedagogische-psychologie-und-motivation/personen/oettingen-gabriele/dokumente/kappes-oettingen-2011.pdf)). Pairing the wish with the obstacle and a plan (WOOP) works better. | Don't only "picture it as if it's already happening." Picture it, then name **what inner obstacle could get in the way**, then the if-then plan. |
| **Picturing the *steps* beats picturing the *result*.** Students who pictured how they'd study got better grades than students who pictured getting an A ([Pham & Taylor, 1999](https://journals.sagepub.com/doi/10.1177/0146167299025002010)). | The visualization timer says *"Picture yourself doing it: starting the conversation, asking for what you want."* |
| **Talking to yourself by name or as "you" calms emotions better than "I"** ([Kross et al., 2014](https://prod.lsa.umich.edu/lsa/news-events/all-news/lsa-in-the-news/research-by-lsa-psychologist-suggests-talking-to-oneself-in-thir.html)). | SOS cards for hard moments use my name: *"[Name], rejection is information. What did you learn?"* |
| **Self-compassion after a failure drives more improvement than a self-esteem boost.** People who were kind to themselves studied longer after failing ([Breines & Chen, 2012](https://pubmed.ncbi.nlm.nih.gov/22645164/)). | On bad days the app responds with kindness and a next step, not a pep talk. |
| **Habits take about 66 days on average (anywhere from 18 to 254), and missing one day doesn't break them** ([Lally et al., 2010](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)). | Streaks don't reset after one missed day. Expect about two months before a belief feels automatic. |

**In short:** affirmations alone are weak. Affirmations that I believe, plus collected evidence, plus a specific if-then action, plus kindness when I slip, are backed by much stronger evidence.

---

## 3. What users of other affirmation apps say

These come from app store reviews and review sites. They're anecdotes, not studies, but the same themes keep coming up.

| Theme | Source | Design rule for my app |
|---|---|---|
| Built-in affirmations feel **generic and repetitive** after a while, so people cancel. | [I Am app reviews](https://www.selfpause.com/resources/i-am-affirmations), [App Store](https://apps.apple.com/us/app/i-am-daily-affirmations/id874656917?see-all=reviews&platform=ipad) | Everything is built from **my own beliefs and words**. The AI only suggests and never fills the app with filler. Show a different 3–5 each day. |
| **Too many notifications** (one user counted about 10 a day). | [Fabulous reviews](https://www.healthline.com/healthy/fabulous-app-review), [App Store](https://apps.apple.com/dk/app/id1203637303?l=en-gb) | Only 2 reminders by default (morning and night). I choose the times, and they're easy to turn off. |
| People love **recording affirmations in their own voice**. It feels strange at first, then "weirdly comforting." One complaint: reminders didn't play the recording. | [Bustle on ThinkUp](https://www.bustle.com/wellness/manifest-out-loud-thinkup-app-review), [ThinkUp App Store](https://apps.apple.com/app/id906660772) | Add own-voice recording, allow re-recording, and let reminders play my recording. |
| People value a **gentle, no-pressure** app: "no streaks, no pressure." | [Finch reviews](https://apps.apple.com/gb/app/id1528595748) | Use a soft tone, keep streaks optional, and never send guilt messages. |
| **Broken widgets, reminders that don't arrive, glitchy streak counters.** | [I Am reviews](https://worldsapps.com/reviews-i-am-daily-affirmations) | Keep it simple and reliable. A widget and reminders that always work beat many features. |
| **Surprise charges, features moved behind a paywall.** | [I Am](https://play.google.com/store/apps/details?id=com.hrd.iam&hl=en_NZ), [Fabulous](https://habi.app/insights/fabulous-alternatives/) | Not an issue for a personal app. If I ever sell it: clear pricing and a reminder before any trial ends. |
| **AI-written content feels irrelevant** to some users. | [I Am App Store reviews](https://apps.apple.com/us/app/i-am-daily-affirmations/id874656917?see-all=reviews&platform=ipad) | The AI must use my own journal and beliefs, and I approve everything it writes before it's added. |

---

## 4. Core features (updated with the research)

### A. Daily ritual (morning and night, about 5 minutes)
**Morning**
1. Show 3 to 5 beliefs, not all 18. Pick the lowest-rated ones that are **4 or higher** (lower ones show their bridge step instead), plus anything that fits today, like a date or a sales call.
2. For each one, use a **10-second picture-the-steps timer**: see yourself *doing* it, not just the happy result.
3. **Name the obstacle:** "What inside me could get in the way today?" (Example: "I'll want to over-give so she likes me.")
4. **Lock in one if-then plan:** "If ___, then I'll ___."

**Night**
1. Did the if-then plan happen? (yes / partly / no)
2. **Evidence:** "What happened today that proves one of these is true?"
3. Re-rate one or two beliefs from 0 to 10.
4. If it was a hard day, get a **self-compassion prompt** instead of a pep talk: *"What would you say to a friend who had this day?"*

### B. Believability tracker and routing
- Rate each belief from 0 to 10 over time, with a small chart for each one.
- **Routing based on the research:**
  - **0–3:** don't repeat it as an affirmation. Work on the bridge step, collect evidence and do values writing.
  - **4–7:** it's an active affirmation with an if-then plan.
  - **8+ for about two months:** it **graduates** and gets reviewed monthly.
- Count kept promises ("12 if-then plans kept this week"). This is direct evidence for *"I keep promises to myself, and that's where my confidence comes from."*

### C. Evidence journal (probably the most important feature)
- Each belief has its own list of evidence: moments it was true.
- On low-score days, the app shows my own past evidence: *"On March 3rd she offered to pay and you let her. It felt good."*

### D. Bridge beliefs (for anything rated 0 to 3)
The AI creates steps that I can actually believe:
1. "I'm willing to consider that I might be enough."
2. "I'm learning that my worth isn't a transaction."
3. "More and more, I let good things in without keeping score."
4. "I'm already enough as I am."

I work on the step I can believe at 4 or higher, then move up.

### E. Values writing (twice a week, 5 minutes)
- Pick one value: family, honesty, helping people, growth or freedom.
- Write about why it matters and how it'll show up in my future. The question looks forward, as the brain-scan research suggests.
- This is aimed straight at the root belief: my worth comes from what I value and who I am, not from what I produce.

---

## 5. AI features

### F. Limiting-belief finder (guided conversation)
I describe a moment where I felt stuck or bad. The AI asks questions one at a time, CBT-style:
- What were you telling yourself in that moment?
- What are you afraid it says about you?
- Where did you first learn this? Who taught you?
- What's the evidence for it? Against it?
- What has believing it cost you?
- What would you rather believe? (The AI drafts 3 options, and I pick or edit one.)

It saves the result as **limiting belief → new belief → bridge steps → obstacle → if-then plan**.

### G. AI suggests new beliefs to work on
- **From my goals:** I set goals (a loving family, great money from meaningful work, social ease, self-discipline). The AI suggests limiting beliefs that commonly block each goal, and I mark which ones feel true. Examples:
  - Sales: "Asking for money is pushy." / "If they say no, I failed."
  - Dating: "I have to be impressive to be chosen." / "If I need something, I'm too much."
  - Discipline: "I'll start when I feel ready."
- **From my journal:** every week the AI points out patterns: *"You wrote 'I should have…' 6 times this week. Want to look at the belief behind that?"*
- **I approve everything.** Nothing gets added without my OK, to avoid the "irrelevant AI content" problem from the reviews.

### H. Affirmation rewriter
Paste a rough version and it returns:
- one in first person, present tense, positive wording
- a believability check ("This might feel like a 2. Want a bridge version?")
- a suggested if-then plan

### I. In-the-moment mode (SOS cards, using my name)
- **Before a date:** *"[Name], you can take your time. Ask one curious question."*
- **Before a sales call:** *"[Name], listen first. They say yes because you help."*
- **After a rejection:** a 2-minute debrief. What information did you get? What did you do well? What will you try next time?
- **When self-talk turns harsh:** a self-compassion line, then pick the smallest next step.

### J. Weekly review
The AI summarizes my week: ratings that went up, evidence I logged, plans kept. It then suggests one belief to graduate, one to focus on, and one new one to try.

---

## 6. Extras
- **My own voice:** record affirmations, re-record them anytime, and have reminders play them.
- **Gentle reminders:** 2 per day by default, at times I choose. Add a home-screen widget showing today's one belief and its if-then plan.
- **Streaks with grace:** missing one day doesn't reset to zero.
- **Future-self letter:** a letter from "the man who already lives my dream life." It includes how he handled the obstacles, not just the happy ending.
- **Private by default:** the journal stays on my device, and only what I choose is sent to the AI.

---

## 7. Build plan

The step-by-step build plan is in [`PLAN.md`](PLAN.md).
