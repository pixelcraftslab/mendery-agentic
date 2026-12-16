// fallback-reply.js — Pixelcraft addition. When the model cannot be reached after retries,
// build the reply from the last tool result so the visitor always gets a final answer.

function parse(content) {
  try { return JSON.parse(content); } catch { return null; }
}

function slotLine(s) { return `${s.date} at ${s.time} with ${s.fixer}${s.venue ? " (" + s.venue + ")" : ""}`; }

function describe(name, content) {
  const r = parse(content);
  if (!r) return null;
  if (r.status === "cancelled") return "Okay, I didn't do that. Nothing was changed.";
  if (r.status === "unknown") return "I couldn't confirm whether that went through. Please check the page before trying again.";
  const res = r.result !== undefined ? r.result : r;
  if (res && res.ok === false) return `That didn't go through: ${res.reason || "the site refused the request"}`;
  const short = String(name || "").replace(/^website_/, "");
  if (short === "book_repair_slot" && res?.booking) {
    const b = res.booking;
    return `Booked! Your code is ${b.code}. ${b.item}, ${b.date} at ${b.time}, ${b.venue}, with ${b.fixer}. Please keep the code: you need it with your last name to look up or cancel the booking. Bring the item and we'll fix it together.`;
  }
  if (short === "cancel_booking" && res?.booking) return `Cancelled booking ${res.booking.code}. The slot is free for someone else.`;
  if (short === "cancel_booking" && res?.ok) return "The booking is cancelled and the slot is free again.";
  if (short === "look_up_booking" && res?.booking) {
    const b = res.booking;
    return `Booking ${b.code} is ${b.status}: ${b.item}, ${b.date} at ${b.time}, ${b.venue}, with ${b.fixer}.`;
  }
  if (short === "find_free_slots" && Array.isArray(res?.freeSlots)) {
    return res.freeSlots.length
      ? "Here are the next free slots:\n" + res.freeSlots.map((s) => `- ${slotLine(s)} (id ${s.id})`).join("\n")
      : "There are no free slots for that. Try another category or date.";
  }
  if (short === "fill_booking_form" && res?.bookingForm) return "I've filled in the booking form on the page. Please review it and press the button to book.";
  if (short === "search_repair_tips") {
    const g = res?.guides?.[0];
    if (res?.notAcceptedMatches?.length) return `We can't accept this one: ${res.notAcceptedMatches.join(", ")}.`;
    if (g) return `We can look at this. Likely causes: ${[].concat(g.causes || g.likelyCauses || []).join("; ") || "a fixer will diagnose it"}. What to bring: ${[].concat(g.bring || g.whatToBring || "the item").join(", ")}.`;
    return res?.note || "A fixer can look at it at a Saturday session.";
  }
  if (typeof res?.text === "string" && res.text.trim()) return res.text.trim();
  if (short === "get_cafe_state") return "Mendery runs free repair sessions on Saturdays from 10:00 to 14:00 in one-hour slots. Tell me what's broken and I can find a slot.";
  return null;
}

/** Template a reply from the tool results after the visitor's latest message, or null. */
export function fallbackReply(messages) {
  let lastUser = -1;
  for (let i = messages.length - 1; i >= 0; i--) if (messages[i].role === "user") { lastUser = i; break; }
  const tools = messages.slice(lastUser + 1).filter((m) => m.role === "tool");
  if (!tools.length) return null;
  // Prefer the latest booking or cancellation result, then the latest result of any kind.
  const order = [...tools].reverse();
  const act = order.find((m) => /book_repair_slot|cancel_booking/.test(m.name || ""));
  for (const m of act ? [act, ...order] : order) {
    const text = describe(m.name, m.content);
    if (text) return text;
  }
  return "I got the result from the site, but I couldn't put it into words just now. Please check the page for the latest status.";
}
