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

## Limits
The free public model endpoint allows one request at a time and short prompts, so a busy moment can show "wait a minute"; picking another provider in ⚙ settings avoids that. Bookings are stored in page memory only (it's a demo site).

## Credits and license
Site code © Pixelcraft, MIT (see LICENSE). The browser runtime in `site/runtime/` is from cognizant-ai-labs/agentic-web, Apache-2.0, lightly patched.
Contact: swbt0r8x@mail.grokbot.com
