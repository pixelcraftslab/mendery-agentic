// Registers Mendery's operations with the agent runtime. Each action wraps App.page.
import { App } from "./script.js";

const str = (d, max = 120) => ({ type: "string", minLength: 1, maxLength: max, description: d });

export function registerActions(actions) {
  actions.register({
    name: "get_cafe_state", effect: "read",
    description: "Read Mendery's opening hours, repair categories, items it does not accept, volunteer fixers and their skills, the parts policy, the booking form's current contents and version, and the latest booking made on this page. Call it before answering about what the café does or accepts.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => App.page.getState(),
  });
  actions.register({
    name: "search_repair_tips", effect: "read",
    description: "Search Mendery's own repair guides for a broken item or fault described in plain words, such as 'kettle not heating'. Returns matching guides (category, likely causes, what to bring) and any match on the not-accepted list.",
    inputSchema: { type: "object", additionalProperties: false, required: ["query"], properties: { query: str("The item and fault in plain words.", 200) } },
    execute: (a) => App.page.searchTips(a.query),
  });
  actions.register({
    name: "find_free_slots", effect: "read",
    description: "List free 1-hour repair slots for one category, optionally on one date (YYYY-MM-DD, a Saturday). Returns slot ids with date, time, fixer and venue. Use only these ids when booking.",
    inputSchema: { type: "object", additionalProperties: false, required: ["category"], properties: { category: { type: "string", enum: App.page.categoryIds(), description: "Repair category id." }, date: { type: "string", format: "date", description: "Optional date, YYYY-MM-DD." } } },
    execute: (a) => App.page.findSlots(a.category, a.date, 4),
  });
  actions.register({
    name: "fill_booking_form", effect: "write",
    description: "Fill in the visible booking form on the page with the details the visitor gave, so they can review it. Does not book. Leave out fields the visitor has not given.",
    inputSchema: { type: "object", additionalProperties: false, properties: { category: { type: "string", enum: App.page.categoryIds() }, sessionId: str("Slot id from website_find_free_slots.", 40), item: str("The item to repair."), fault: str("What is wrong with it.", 300), firstName: str("First name.", 60), lastName: str("Last name.", 60), email: str("Email.", 120) } },
    execute: (a) => App.page.fillForm(a),
  });
  actions.register({
    name: "book_repair_slot", effect: "irreversible",
    description: "Book one free slot for one item. First get the slot id from website_find_free_slots and ask the visitor for the item, first name, last name and email. The browser asks the visitor to confirm. Returns the booking code, or ok false with the site's reason (for example a not-accepted item or a taken slot).",
    inputSchema: { type: "object", additionalProperties: false, required: ["sessionId", "item", "firstName", "lastName", "email"], properties: { sessionId: str("Slot id from website_find_free_slots.", 40), item: str("The item to repair."), fault: str("What is wrong with it.", 300), firstName: str("First name.", 60), lastName: str("Last name.", 60), email: str("Email for the confirmation.", 120) } },
    execute: (a) => App.page.book(a),
  });
  actions.register({
    name: "look_up_booking", effect: "read",
    description: "Look up a booking by its code (like MD-4FQ8) and the last name on it.",
    inputSchema: { type: "object", additionalProperties: false, required: ["code", "lastName"], properties: { code: str("Booking code.", 12), lastName: str("Last name on the booking.", 60) } },
    execute: (a) => App.page.lookUp(a.code, a.lastName),
  });
  actions.register({
    name: "cancel_booking", effect: "irreversible",
    description: "Cancel a booking by code and last name so the slot is free for someone else. The browser asks the visitor to confirm.",
    inputSchema: { type: "object", additionalProperties: false, required: ["code", "lastName"], properties: { code: str("Booking code.", 12), lastName: str("Last name on the booking.", 60) } },
    execute: (a) => App.page.cancel(a.code, a.lastName),
  });
}
