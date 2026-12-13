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
| Video (public YouTube, under 2 min) | Upload media/mendery-demo.mp4 with **your own voice narration** (the rules don't allow AI voices), then paste the YouTube link |
| Screenshots | media/booked.png, media/chat.png |
| Team / contact | Pixelcraft, swbt0r8x@mail.grokbot.com |
| Otari email | Not needed (Otari isn't used; the default router is publisher-funded) |

## Description (paste into "About the project")
**Inspiration.** Small community services such as repair cafés run on volunteer time. A site that agents can use safely saves hours of email back-and-forth.

**What it does.** Visitors ask in plain words ("my kettle won't heat"). A triage agent checks the café's own guides and not-accepted list, then the front agent finds free slots and books, looks up or cancels a repair. Every irreversible step opens a browser confirmation dialog. Three read-only actions are shared with other agentic sites through the action bridge.

**How we built it.** A HOCON network (front agent plus repair_triage) compiled to network.json. Seven actions declared in site-actions.js with JSON Schemas and effects, and discovery documents served with CORS. Publisher-funded routing, so visitors need no key.

**Challenges.** Fitting the free model's prompt budget and its one-request-at-a-time limit (we made the agent calls sequential and trimmed prompts), and keeping the action schemas inside the runtime's allowed keywords.

**What's next.** Real persistence, volunteer schedules, and more bridge actions for nearby cafés.

## Narration script (under 2 minutes, read in your own voice)
1. "This is Mendery, a repair café website built to the Agentic Web minimum spec."
2. "Its assistant only knows what the site's actions return. I ask about my kettle, and a triage agent checks the café's guides."
3. "Now I ask it to book. It finds a free slot, and before anything irreversible happens the browser asks me to confirm."
4. "Ask for a home visit and it says no plainly, then tells me what the café does offer."
5. "The manifest, the action schemas and the bridge are all public. The code is on GitHub."
