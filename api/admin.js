const { db, isAdmin } = require("../lib/lib");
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
  } else return res.status(400).json({ error: "Bad request." });
  if (r.error) return res.status(500).json({ error: r.error.message });
  res.json(r.data || { ok: true });
};
