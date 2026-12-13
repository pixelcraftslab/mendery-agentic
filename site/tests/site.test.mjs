import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { App } from "../script.js";
import { registerActions } from "../site-actions.js";

const reg = {}; registerActions({ register: (d) => { reg[d.name] = d; } });
const manifest = JSON.parse(readFileSync(new URL("../agent-manifest.json", import.meta.url)));

test("every manifest agentTool is registered with a schema and effect", () => {
  for (const name of manifest.actions.agentTools) {
    assert.ok(reg[name], name); assert.ok(["read", "write", "irreversible"].includes(reg[name].effect)); assert.equal(reg[name].inputSchema.type, "object");
  }
  assert.equal(reg.book_repair_slot.effect, "irreversible"); assert.equal(reg.cancel_booking.effect, "irreversible");
});
test("triage finds guides and flags refused items", () => {
  assert.equal(reg.search_repair_tips.execute({ query: "kettle not heating" }).guides[0].id, "g-kettle");
  assert.ok(reg.search_repair_tips.execute({ query: "microwave" }).notAcceptedMatches.length > 0);
});
test("slots, booking, look-up and cancel use the page's own rules", () => {
  const slot = reg.find_free_slots.execute({ category: "bikes" }).freeSlots[0];
  const bad = reg.book_repair_slot.execute({ sessionId: slot.id, item: "Microwave oven", firstName: "A", lastName: "B", email: "a@b.co" });
  assert.equal(bad.ok, false);
  const ok = reg.book_repair_slot.execute({ sessionId: slot.id, item: "Bike brakes", firstName: "Ana", lastName: "Silva", email: "ana@example.com" });
  assert.equal(ok.ok, true); assert.match(ok.booking.code, /^MD-/);
  assert.equal(reg.book_repair_slot.execute({ sessionId: slot.id, item: "Bike", firstName: "X", lastName: "Y", email: "x@y.co" }).ok, false, "slot is taken now");
  assert.equal(reg.look_up_booking.execute({ code: ok.booking.code, lastName: "silva" }).booking.status, "confirmed");
  assert.equal(reg.cancel_booking.execute({ code: ok.booking.code, lastName: "Silva" }).ok, true);
  assert.ok(reg.find_free_slots.execute({ category: "bikes" }).freeSlots.some((s) => s.id === slot.id), "slot freed");
});
test("fill_booking_form changes only the form and bumps the version", () => {
  const v = App.page.version; const r = reg.fill_booking_form.execute({ category: "textiles", item: "Jacket" });
  assert.equal(r.bookingForm.item, "Jacket"); assert.equal(App.page.version, v + 1);
});
test("the published network names every website tool the manifest exposes", () => {
  const net = readFileSync(new URL("../mendery_repair_cafe.network.json", import.meta.url), "utf8");
  for (const name of manifest.actions.agentTools) assert.ok(net.includes("website_" + name), name);
});
