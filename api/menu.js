const { db } = require("../lib/lib");
module.exports = async (req, res) => {
  const { data, error } = await db.from("menu_items").select("id,category,name,variant,description,price").eq("active", true).order("sort");
  if (error) return res.status(500).json({ error: "Could not load menu." });
  res.setHeader("Cache-Control", "s-maxage=20, stale-while-revalidate");
  res.json(data);
};
