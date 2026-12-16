import test from "node:test";
import assert from "node:assert/strict";
import { fallbackReply } from "../runtime/fallback-reply.js";
const m = (name, o) => [{ role: "user", content: "x" }, { role: "assistant", content: null }, { role: "tool", name, content: JSON.stringify(o) }];
test("booking result becomes a confirmation with the code", () => {
  const t = fallbackReply(m("website_book_repair_slot", { status: "succeeded", result: { ok: true, booking: { code: "MD-AB12", item: "kettle", date: "2026-12-19", time: "10:00", venue: "Hall", fixer: "Ivo", status: "confirmed" } } }));
  assert.match(t, /MD-AB12/);
});
test("declined and refused results are reported", () => {
  assert.match(fallbackReply(m("website_book_repair_slot", { status: "cancelled" })), /Nothing was changed/);
  assert.match(fallbackReply(m("website_book_repair_slot", { status: "succeeded", result: { ok: false, reason: "That slot was just taken." } })), /just taken/);
});
test("slots are listed and no tool result gives null", () => {
  assert.match(fallbackReply(m("website_find_free_slots", { status: "succeeded", result: { ok: true, freeSlots: [{ id: "S-1", date: "2026-12-19", time: "10:00", fixer: "Mara" }] } })), /S-1/);
  assert.equal(fallbackReply([{ role: "user", content: "hi" }]), null);
});
