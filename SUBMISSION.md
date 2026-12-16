# Devpost submission: Open Agentic Web Challenge

Submit at the Open Agentic Web Challenge page on Devpost (sign in with GitHub or email).
Deadline: Jan 11, 2027, 8:00 am PST (16:00 UTC, 17:00 Skopje time).

| Field | Value |
|---|---|
| Project name | Mendery Repair Café: an agentified website |
| Tagline | A repair café site whose assistant books, checks and cancels repairs through typed, confirmable website actions |
| Live site URL | https://mendery-repair-cafe.netlify.app |
| Code repository | https://github.com/pixelcraftslab/mendery-agentic |
| Agent manifest | https://mendery-repair-cafe.netlify.app/agent-manifest.json |
| Built with | Neuro SAN HOCON, agentic-web nsdeploy runtime, JavaScript, HTML/CSS, Netlify |
| Video (public YouTube, under 2 min) | media/mendery-final-silent.mp4 (1:26, silent, 1920x1080, with on-screen captions). The rules need your own voice (no AI voice): record a voice-over using the timed narration script below, upload to YouTube as public, paste the link |
| Screenshots | media/booked.png (booking made, code shown), media/chat.png (declined request) |
| Team / contact | Pixelcraft, swbt0r8x@mail.grokbot.com |
| Otari email | Not needed (Otari isn't used; the default router is publisher-funded) |

## Description (paste into "About the project")
**Inspiration.** Small community services such as repair cafés run on volunteer time. A site that agents can use safely saves hours of email back-and-forth.

**What it does.** Visitors ask in plain words ("my kettle won't heat"). A triage agent checks the café's own guides and not-accepted list, then the front agent finds free slots and books, looks up or cancels a repair. Every irreversible step opens a browser confirmation dialog. Three read-only actions are shared with other agentic sites through the action bridge.

**How we built it.** A HOCON network (front agent plus repair_triage) compiled to network.json. Seven actions declared in site-actions.js with JSON Schemas and effects, and discovery documents served with CORS. Publisher-funded routing, so visitors need no key.

**Challenges.** Fitting the free model's prompt budget and its one-request-at-a-time limit (we made the agent calls sequential and trimmed prompts), and keeping the action schemas inside the runtime's allowed keywords.

**What's next.** Real persistence, volunteer schedules, and more bridge actions for nearby cafés.

## Narration script for media/mendery-final-silent.mp4 (timed, read in your own voice)
The video is 1:26 long (86.5 s), silent, 1920x1080, with on-screen captions. The waits for the AI model are sped up. Start each line at its timestamp. The script is about 150 words, about 1:05 of speech at a relaxed pace, so each line fits its slot. The rules need your own voice (no AI voice).

| Time | On screen | Say |
|---|---|---|
| 0:00 | Home page, caption "Mendery … (Pixelcraft)" | This is Mendery, a repair café site built to the Agentic Web minimum spec. |
| 0:08 | Step 1: typing the kettle question | I ask about my kettle, which won't heat. |
| 0:12 | Step 1: the assistant works (sped up) | A triage agent checks the café's own repair guides. |
| 0:19 | Step 1: answer: kettles accepted, likely causes, what to bring | Kettles are accepted. It lists likely causes and what to bring. |
| 0:25 | Step 2: fresh chat, asking for free appliance slots | In a fresh chat, I ask for free slots, a read-only action. |
| 0:30 | Step 2: table of free slots | Here are the free Saturday slots. |
| 0:34 | Step 3: asking it to fill the booking form | Next, I ask it to fill in the booking form. |
| 0:42 | Step 3: form filled, "Nothing is booked yet" | It fills the form for review. Nothing is booked yet. |
| 0:46 | The filled booking form on the page | Here is the filled form on the page. |
| 0:51 | Step 4: "Looks right. Book it now." | I tell it to book. |
| 0:53 | Confirmation dialog "Book this repair slot?" | Booking is irreversible, so the browser asks me to confirm. |
| 1:00 | Booking code MD-H0XV in the chat | After I confirm, the booking code appears in the chat. |
| 1:04 | Receipt on the page: "Booked! Your code is MD-H0XV" | And the same code is shown on the page. |
| 1:12 | Step 5: asking for a home visit for a washing machine | Finally, I ask for a home visit. |
| 1:17 | Step 5: "No — Mendery cannot do home visits…" | It says no, and explains what the café does offer. |
| 1:21 | Closing caption "Mendery Repair Café · Pixelcraft" | The manifest, schemas and code are public on GitHub. |
