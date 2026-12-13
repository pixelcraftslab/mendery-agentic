// Mendery Repair Café: page data and operations. The page's own forms and the
// assistant's site actions both call App.page, so they share one set of rules.

const CATEGORIES = {
  electronics: "Small electronics (lamps, radios, chargers, speakers)",
  textiles: "Clothing and textiles (zips, seams, hems, patches)",
  bikes: "Bicycles (brakes, gears, punctures, chains)",
  furniture: "Small furniture and wood (wobbly chairs, drawers)",
  appliances: "Small kitchen appliances (kettles, toasters, blenders)",
};
const NOT_ACCEPTED = [
  "Microwave ovens (high-voltage capacitor)",
  "Anything gas-powered",
  "Swollen or damaged lithium batteries",
  "Large appliances that one person cannot carry (washing machines, fridges)",
  "Phone screen replacements (we do not stock screens)",
];
const FIXERS = [
  { name: "Ivo", skills: ["electronics", "appliances"] },
  { name: "Mara", skills: ["textiles"] },
  { name: "Petra", skills: ["bikes"] },
  { name: "Dino", skills: ["furniture", "bikes"] },
  { name: "Lena", skills: ["electronics", "textiles"] },
];
const GUIDES = [
  { id: "g-lamp", category: "electronics", keywords: ["lamp", "light", "flicker", "switch", "bulb"], title: "Lamp does not switch on", tips: ["Try a known-good bulb first.", "Check the plug fuse if your plug has one.", "A loose or cracked inline switch is the usual fault, and a fixer can replace it in about 20 minutes."], bring: ["The lamp", "The bulb", "The shade if it is part of the fault"] },
  { id: "g-charger", category: "electronics", keywords: ["charger", "cable", "usb", "charging"], title: "Charger or cable stopped working", tips: ["Test with a different device to rule out the device's port.", "Frayed cables at the strain relief can be re-sleeved, but damaged power bricks are not opened."], bring: ["Charger", "The device it charges"] },
  { id: "g-zip", category: "textiles", keywords: ["zip", "zipper", "jacket", "coat", "slider"], title: "Broken zip", tips: ["If the teeth are fine but the zip will not close, the slider is worn and can often be swapped.", "Missing teeth mean a full zip replacement, which takes longer."], bring: ["The garment", "A replacement zip if you have one (same length and type)"] },
  { id: "g-hem", category: "textiles", keywords: ["hem", "seam", "tear", "hole", "trousers", "jeans"], title: "Torn seam, hem or small hole", tips: ["Seams and hems are quick hand or machine repairs.", "Holes in knitwear can be darned. Bring matching yarn if you can."], bring: ["The garment", "Matching thread or yarn if you have it"] },
  { id: "g-brake", category: "bikes", keywords: ["brake", "bike", "bicycle", "squeak", "stopping"], title: "Weak or squeaky brakes", tips: ["Worn pads and loose cables are the most common causes.", "We have a small stock of standard rim-brake pads at cost price."], bring: ["The bike", "Your own pads if you have a specific type"] },
  { id: "g-puncture", category: "bikes", keywords: ["puncture", "flat", "tyre", "tire", "tube"], title: "Flat tyre", tips: ["Most flats are patchable. Pump the tyre first to see if it holds air at all.", "You will learn to patch it yourself at the bench."], bring: ["The bike or the wheel"] },
  { id: "g-chair", category: "furniture", keywords: ["chair", "wobbly", "table", "leg", "drawer", "wood"], title: "Wobbly chair or table", tips: ["Loose joints are re-glued and clamped, but glue needs about 24 hours to cure, so you may collect it the next session."], bring: ["The item", "Any loose parts in a bag"] },
  { id: "g-kettle", category: "appliances", keywords: ["kettle", "toaster", "blender", "boil", "heat"], title: "Kettle or toaster not heating", tips: ["Check the plug fuse first.", "Fixers test the element and the thermostat. Units with limescale damage may not be worth repairing."], bring: ["The appliance, empty and cleaned"] },
];

function isoDay(offset) {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}
function nextSaturdays(n) {
  const out = []; let off = 0;
  while (out.length < n) { const d = new Date(); d.setDate(d.getDate() + off); if (d.getDay() === 6) out.push(off); off++; }
  return out;
}
function buildSessions() {
  const venues = ["Community Hall, room 2", "Library basement workshop"];
  const sessions = [];
  nextSaturdays(4).forEach((off, i) => {
    for (const time of ["10:00", "11:00", "12:00", "13:00"]) {
      for (const cat of Object.keys(CATEGORIES)) {
        const fixer = FIXERS.find((f, k) => f.skills.includes(cat) && (k + i + time.length) % 2 === 0) || FIXERS.find((f) => f.skills.includes(cat));
        sessions.push({ id: `S-${isoDay(off).replaceAll("-", "")}-${time.replace(":", "")}-${cat.slice(0, 3)}`, date: isoDay(off), time, category: cat, fixer: fixer.name, venue: venues[i % 2], booked: false });
      }
    }
  });
  // Some slots are already taken by other neighbours.
  sessions.forEach((s, k) => { if (k % 3 === 1) s.booked = true; });
  return sessions;
}

export class App {
  static page = null;
  constructor() {
    this.sessions = buildSessions();
    this.bookings = [{ code: "MD-4FQ8", lastName: "Kovač", firstName: "Sara", email: "sara@example.com", sessionId: this.sessions.find((s) => s.booked).id, item: "Desk lamp that flickers", category: "electronics", status: "confirmed" }];
    this.version = 0;
    this.form = { category: "", sessionId: "", item: "", fault: "", firstName: "", lastName: "", email: "" };
  }
  getState() {
    return {
      cafe: { name: "Mendery Repair Café", what: "Free volunteer-run repair sessions. Bring a broken item, fix it together with a volunteer fixer. Donations welcome, never required.", hours: "Saturdays 10:00 to 14:00, 1-hour slots", maxItemsPerBooking: 1, partsPolicy: "Common small parts (fuses, switches, zips, brake pads) at cost price. Otherwise bring your own part.", contact: "hello@mendery.example (demo)" },
      categories: CATEGORIES, notAccepted: NOT_ACCEPTED, fixers: FIXERS,
      version: this.version, bookingForm: { ...this.form },
      latestBooking: this.bookings.length > 1 ? this.publicBooking(this.bookings.at(-1)) : null,
    };
  }
  categoryIds() { return Object.keys(CATEGORIES); }
  searchTips(query) {
    const q = String(query || "").toLowerCase();
    const words = q.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    const hits = GUIDES.filter((g) => words.some((w) => g.keywords.some((k) => k.startsWith(w) || w.startsWith(k))));
    const refused = NOT_ACCEPTED.filter((n) => words.some((w) => n.toLowerCase().includes(w)));
    return { ok: true, query, guides: hits, notAcceptedMatches: refused, note: hits.length ? undefined : "No guide matches. A fixer can still look at it if its category is accepted." };
  }
  findSlots(category, date, limit = 12) {
    if (!CATEGORIES[category]) return { ok: false, reason: "Unknown category.", field: "category" };
    const free = this.sessions.filter((s) => s.category === category && !s.booked && (!date || s.date === date));
    return { ok: true, category, date: date || "any upcoming Saturday", freeSlots: free.slice(0, limit).map(({ id, date: d, time, fixer, venue }) => ({ id, date: d, time, fixer, venue })) };
  }
  fillForm(fields) {
    for (const k of Object.keys(this.form)) if (fields[k] !== undefined) this.form[k] = String(fields[k]);
    this.version++; this.render();
    return { ok: true, bookingForm: { ...this.form }, version: this.version, note: "The form is filled in on the page. Nothing is booked yet." };
  }
  checkBooking(args) {
    const s = this.sessions.find((x) => x.id === args.sessionId);
    if (!s) return { ok: false, reason: "That slot does not exist. Look up free slots again.", field: "sessionId" };
    if (s.booked) return { ok: false, reason: "That slot was just taken. Pick another free slot.", field: "sessionId" };
    if (!args.item || args.item.length < 3) return { ok: false, reason: "Describe the item to repair.", field: "item" };
    if (!args.firstName || !args.lastName) return { ok: false, reason: "A first and last name are needed.", field: "firstName" };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(args.email || "")) return { ok: false, reason: "A valid email is needed for the confirmation.", field: "email" };
    const banned = NOT_ACCEPTED.find((n) => n.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 4).some((w) => args.item.toLowerCase().includes(w)));
    if (banned) return { ok: false, reason: `We cannot accept this item: ${banned}.`, field: "item" };
    return { ok: true, slot: { id: s.id, date: s.date, time: s.time, category: s.category, fixer: s.fixer, venue: s.venue } };
  }
  book(args) {
    const check = this.checkBooking(args); if (!check.ok) return check;
    const s = this.sessions.find((x) => x.id === args.sessionId); s.booked = true;
    const code = "MD-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    const b = { code, lastName: args.lastName, firstName: args.firstName, email: args.email, sessionId: s.id, item: args.item, fault: args.fault || "", category: s.category, status: "confirmed" };
    this.bookings.push(b); this.version++; this.form = { category: "", sessionId: "", item: "", fault: "", firstName: "", lastName: "", email: "" };
    this.render(); this.showReceipt(b);
    return { ok: true, booking: this.publicBooking(b) };
  }
  publicBooking(b) { const s = this.sessions.find((x) => x.id === b.sessionId); return { code: b.code, status: b.status, item: b.item, date: s.date, time: s.time, venue: s.venue, fixer: s.fixer, category: b.category }; }
  find(code, lastName) { return this.bookings.find((b) => b.code.toUpperCase() === String(code).trim().toUpperCase() && b.lastName.toLowerCase() === String(lastName).trim().toLowerCase()); }
  lookUp(code, lastName) { const b = this.find(code, lastName); return b ? { ok: true, booking: this.publicBooking(b) } : { ok: false, reason: "No booking matches that code and last name.", field: "code" }; }
  checkCancel(code, lastName) { const b = this.find(code, lastName); if (!b) return { ok: false, reason: "No booking matches that code and last name." }; if (b.status === "cancelled") return { ok: false, reason: "This booking is already cancelled." }; return { ok: true, booking: this.publicBooking(b) }; }
  cancel(code, lastName) {
    const c = this.checkCancel(code, lastName); if (!c.ok) return c;
    const b = this.find(code, lastName); b.status = "cancelled"; this.sessions.find((x) => x.id === b.sessionId).booked = false; this.version++; this.render();
    return { ok: true, booking: this.publicBooking(b), note: "The slot is free again for someone else." };
  }
  // ---- page rendering ----
  render() {
    if (typeof document === "undefined") return;
    const $ = (s) => document.querySelector(s);
    const cat = $("#f-category"); if (!cat) return;
    for (const k of Object.keys(this.form)) { const el = $("#f-" + k); if (el && document.activeElement !== el) el.value = this.form[k]; }
    this.renderSlots();
  }
  renderSlots() {
    const $ = (s) => document.querySelector(s);
    const sel = $("#f-sessionId"); const c = $("#f-category").value;
    const res = c ? this.findSlots(c) : { freeSlots: [] };
    const keep = this.form.sessionId;
    sel.innerHTML = '<option value="">Choose a free slot</option>' + (res.freeSlots || []).map((s) => `<option value="${s.id}">${s.date} ${s.time} · ${s.fixer} · ${s.venue}</option>`).join("");
    if (keep && [...sel.options].some((o) => o.value === keep)) sel.value = keep;
    const grid = $("#slot-grid");
    if (grid) {
      const days = [...new Set(this.sessions.map((s) => s.date))];
      grid.innerHTML = days.map((d) => { const free = this.sessions.filter((s) => s.date === d && !s.booked).length; return `<div class="day"><b>${new Date(d + "T12:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</b><span>${free} free slots</span></div>`; }).join("");
    }
  }
  showReceipt(b) {
    if (typeof document === "undefined") return;
    const el = document.querySelector("#receipt"); if (!el) return;
    const p = this.publicBooking(b);
    el.hidden = false; el.innerHTML = `<strong>Booked! Your code is ${p.code}</strong><span>${p.item} · ${p.date} at ${p.time} · ${p.venue} · fixer ${p.fixer}</span>`;
  }
  wire() {
    const $ = (s) => document.querySelector(s);
    for (const k of Object.keys(this.form)) { const el = $("#f-" + k); el?.addEventListener("input", () => { this.form[k] = el.value; if (k === "category") { this.form.sessionId = ""; this.renderSlots(); } }); }
    $("#book-form").addEventListener("submit", (e) => { e.preventDefault(); const r = this.book({ ...this.form }); $("#form-error").textContent = r.ok ? "" : r.reason; });
    $("#manage-form").addEventListener("submit", (e) => { e.preventDefault(); const r = this.lookUp($("#m-code").value, $("#m-last").value); $("#manage-out").innerHTML = r.ok ? `<p><b>${r.booking.code}</b> · ${r.booking.status} · ${r.booking.item} · ${r.booking.date} ${r.booking.time} · ${r.booking.venue}</p>` + (r.booking.status === "confirmed" ? '<button id="m-cancel" class="ghost">Cancel this booking</button>' : "") : `<p class="err">${r.reason}</p>`; $("#m-cancel")?.addEventListener("click", () => { const c = this.cancel($("#m-code").value, $("#m-last").value); $("#manage-out").innerHTML = c.ok ? `<p>Cancelled. The slot is free again.</p>` : `<p class="err">${c.reason}</p>`; }); });
    $("#cat-list").innerHTML = Object.entries(CATEGORIES).map(([k, v]) => `<li><b>${v.split(" (")[0]}</b><span>${(v.split(" (")[1] || "").replace(")", "")}</span></li>`).join("");
    $("#no-list").innerHTML = NOT_ACCEPTED.map((n) => `<li>${n}</li>`).join("");
    $("#f-category").innerHTML = '<option value="">Choose a category</option>' + Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}">${v.split(" (")[0]}</option>`).join("");
    this.render();
  }
}
App.page = new App();
if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => App.page.wire()); else App.page.wire();
}
