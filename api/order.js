const { db, sendMail, clean } = require("../lib/lib");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  const b = req.body || {};
  const name = clean(b.name, 60), address = clean(b.address, 200), notes = clean(b.notes, 300);
  const phone = String(b.phone || "").replace(/[^0-9+]/g, "");
  if (!name) return res.status(400).json({ error: "Please enter your name." });
  if (phone.length < 10 || phone.length > 15) return res.status(400).json({ error: "Please enter a valid phone number." });
  if (!address) return res.status(400).json({ error: "Please enter your delivery address." });
  const cart = Array.isArray(b.items) ? b.items.slice(0, 40) : [];
  if (!cart.length) return res.status(400).json({ error: "Your cart is empty." });
  // Prices hamesha database se lete hain, customer ke bheje hue nahi
  const { data: menu } = await db.from("menu_items").select("id,name,variant,price").eq("active", true).in("id", cart.map(i => String(i.id)));
  const lookup = Object.fromEntries((menu || []).map(m => [m.id, m]));
  let total = 0; const items = [];
  for (const i of cart) {
    const m = lookup[String(i.id)], qty = parseInt(i.qty, 10);
    if (!m || !(qty >= 1 && qty <= 50)) return res.status(400).json({ error: "Some items in your cart are not valid." });
    items.push({ id: m.id, name: m.name + (m.variant ? " (" + m.variant + ")" : ""), price: m.price, qty }); total += m.price * qty;
  }
  const { data, error } = await db.from("orders").insert({ name, phone, address, notes, items, total }).select("id").single();
  if (error) { console.log(error.message); return res.status(500).json({ error: "Could not save your order. Please call us." }); }
  await sendMail(`New order #${data.id} - Rs ${total}`, [`New order #${data.id}`, "", `Name: ${name}`, `Phone: ${phone}`, `Address: ${address}`, `Notes: ${notes || "-"}`, "", ...items.map(i => `${i.qty} x ${i.name} = Rs ${i.price * i.qty}`), "", `TOTAL: Rs ${total}`].join("\n"));
  res.status(201).json({ id: data.id, total });
};
