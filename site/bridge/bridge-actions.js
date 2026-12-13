// The reads Mendery shares with other agent sites, through its action bridge.
// They return only what the public page shows (categories, guides, free slots), so every site may call them.
import { App } from "../script.js";

class BridgeActions {
  static EVERY_SITE = ["*"];
  static registerActions(actions) {
    actions.register({
      name: "get_cafe_state", effect: "read", availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE,
      description: "Read Mendery's opening hours, repair categories, items it does not accept, volunteer fixers and the parts policy. Changes nothing.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => { const s = App.page.getState(); delete s.bookingForm; delete s.latestBooking; return s; },
    });
    actions.register({
      name: "search_repair_tips", effect: "read", availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE,
      description: "Search Mendery's repair guides for an item and fault in plain words. Returns guides and any not-accepted match.",
      inputSchema: { type: "object", additionalProperties: false, required: ["query"], properties: { query: { type: "string", minLength: 1, maxLength: 200 } } },
      execute: (a) => App.page.searchTips(a.query),
    });
    actions.register({
      name: "find_free_slots", effect: "read", availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE,
      description: "List free repair slots for a category, optionally on a date (YYYY-MM-DD). Booking happens on Mendery's own page.",
      inputSchema: { type: "object", additionalProperties: false, required: ["category"], properties: { category: { type: "string", enum: App.page.categoryIds() }, date: { type: "string" } } },
      execute: (a) => App.page.findSlots(a.category, a.date),
    });
  }
}
export const registerActions = BridgeActions.registerActions;
