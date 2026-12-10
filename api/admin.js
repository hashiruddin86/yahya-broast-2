const { db, isAdmin, clean } = require("../lib/lib");
const STATUS = ["new", "preparing", "delivered", "cancelled"];
module.exports = async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Wrong password." });
  const a = req.query.a, b = req.body || {}; let r;
  if (a === "orders") r = await db.from("orders").select("*").order("id", { ascending: false }).limit(100);
  else if (a === "messages") r = await db.from("messages").select("*").order("id", { ascending: false }).limit(100);
  else if (a === "menu") r = await db.from("menu_items").select("*").order("sort");
  else if (a === "status" && STATUS.includes(b.status)) r = await db.from("orders").update({ status: b.status }).eq("id", b.id);
  else if (a === "item") {
    const price = parseInt(b.price, 10);
    if (!(price > 0 && price < 100000)) return res.status(400).json({ error: "Invalid price." });
    r = await db.from("menu_items").update({ price, active: !!b.active }).eq("id", b.id);
  } else if (a === "add") {
    const name = clean(b.name, 80), category = clean(b.category, 40), variant = clean(b.variant, 40), description = clean(b.description, 300);
    const price = parseInt(b.price, 10);
    if (!name) return res.status(400).json({ error: "Please enter item name." });
    if (!category) return res.status(400).json({ error: "Please enter category." });
    if (!(price > 0 && price < 100000)) return res.status(400).json({ error: "Invalid price." });
    const { data: last } = await db.from("menu_items").select("sort").order("sort", { ascending: false }).limit(1);
    const sort = ((last && last[0] && Number(last[0].sort)) || 0) + 1;
    const slug = (name + " " + variant).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "item";
    const row = { category, name, variant, description, price, active: true, sort };
    r = await db.from("menu_items").insert({ id: slug + "-" + Math.random().toString(36).slice(2, 6), ...row });
    // agar id column number/auto wala ho to bina id ke dobara try karo
    if (r.error && r.error.code === "22P02") r = await db.from("menu_items").insert(row);
  } else return res.status(400).json({ error: "Bad request." });
  if (r.error) return res.status(500).json({ error: r.error.message });
  res.json(r.data || { ok: true });
};
