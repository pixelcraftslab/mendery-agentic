# Mendery Repair Café: an agentified website

Mendery is a demo repair café site that follows the **Minimum Viable Specification for a Worldwide Agentic Web** (MVP Profile 0.3, cognizant-ai-labs/agentic-web). Visitors can chat with an on-page assistant that answers from the site's own data and acts on the page through declared, typed website actions. Irreversible steps always ask the visitor to confirm in the browser first.

Live: https://mendery-repair-cafe.netlify.app

## What the assistant can do
- Say whether Mendery accepts an item and what to bring (a `repair_triage` specialist agent searches the café's repair guides).
- Find free Saturday slots by category and date.
- Fill in the booking form for the visitor to review (write), or book directly (irreversible, with a confirmation dialog).
- Look up or cancel a booking by code and last name (cancelling is irreversible and needs confirmation). Demo booking: MD-4FQ8, last name Kovač.
- Decline things the café can't do (home visits, large appliances, payments) and say what it offers instead.

## How it conforms to the spec
- `agent-manifest.json`, `agent-mcp.json` and `.well-known/nsdeploy*.json` are discovery documents, served with CORS (see `_headers`).
- `mendery_repair_cafe.hocon` is the source of truth for the Neuro SAN agent network. It compiles to `mendery_repair_cafe.network.json` (`node scripts/build_network.mjs` from the agentify-website skill).
- `site-actions.js` registers 7 actions, each with a JSON Schema and an effect of read, write or irreversible. `site.js` defines the confirmation dialogs.
- `links.json` and `bridge/` share three read-only actions (cafe state, repair tips, free slots) with other agentic sites through an action bridge.
- The model router is publisher-funded (a keyless, OpenAI-compatible endpoint), so visitors don't need an API key. Visitors can bring their own key/provider in ⚙ AI model settings.

## Run locally
```
cd site && npx serve .        # or any static server
node --test "tests/*.test.mjs"
```

## Reliability on a free model
The default router is a free, keyless OpenAI-compatible gateway (Kilo Gateway, free models). The previous default, Pollinations' anonymous endpoint, started rejecting uncached requests with HTTP 400 "Invalid model or alias" in December 2026. Pixelcraft's changes to the bundled runtime (all marked "Pixelcraft addition"):
- `runtime/llm.js`: every model request goes through one queue (one in flight, 1.5 s apart), retries with backoff on 429, "previous request still running" and 5xx, times out stalled calls after 75 s, and tries other keyless models and routers (Kilo Gateway nemotron lightning, then api.llm7.io, best effort) if the first keeps failing.
- `runtime/fallback-reply.js` and `runtime/runner.js`: if the model still can't be reached after a tool ran, the reply is templated from the tool result (booking code, slots, refusal reason), so the visitor always gets an answer.
- The free model can be slow (up to about 45 s per call at busy times). A visitor can pick another provider in ⚙ AI model settings.

Bookings are stored in page memory only (it's a demo site).

## Demo video
`media/mendery-final-silent.mp4` (the submission video) is recorded headless by `node scripts/record-final.mjs` (Playwright + Chrome, 1920x1080, captions drawn on the page) and cut with the waits for the model sped up. `scripts/e2e-demo.mjs` with `RECORD=1` is the earlier 1280x800 recorder. Without `RECORD=1` the same script is an end-to-end check of the live site: ask, find slots, fill, book with confirmation, booking code, then a declined request.

## Credits and license
Site code © Pixelcraft, MIT (see LICENSE). The browser runtime in `site/runtime/` is from cognizant-ai-labs/agentic-web, Apache-2.0, lightly patched.
Contact: swbt0r8x@mail.grokbot.com
