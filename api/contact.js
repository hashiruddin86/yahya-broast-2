const { db, sendMail, clean } = require("../lib/lib");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  const b = req.body || {}, name = clean(b.name, 60), contact = clean(b.contact, 80), message = clean(b.message, 1000);
  if (!name) return res.status(400).json({ error: "Please enter your name." });
  if (contact.length < 5) return res.status(400).json({ error: "Please enter your phone number or email." });
  if (message.length < 2) return res.status(400).json({ error: "Please write your message." });
  const { error } = await db.from("messages").insert({ name, contact, message });
  if (error) { console.log(error.message); return res.status(500).json({ error: "Could not send. Please call us." }); }
  await sendMail("Website message from " + name, `Name: ${name}\nContact: ${contact}\n\n${message}`, contact);
  res.status(201).json({ ok: true });
};
