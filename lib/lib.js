const { createClient } = require("@supabase/supabase-js");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
const mailer = nodemailer.createTransport({
  host: "smtp.gmail.com", port: 465, secure: true,
  auth: { user: process.env.SMTP_USER, pass: (process.env.SMTP_PASS || "").replace(/\s+/g, "") },
  connectionTimeout: 10000, socketTimeout: 15000
});
// Vercel par function jawab ke baad band ho jata hai, isliye hamesha await karein
async function sendMail(subject, text, replyTo) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return false;
  try {
    await mailer.sendMail({
      from: `"Yahya Broast Website" <${process.env.SMTP_USER}>`,
      to: process.env.OWNER_EMAIL || process.env.SMTP_USER, subject, text,
      replyTo: /^\S+@\S+\.\S+$/.test(replyTo || "") ? replyTo : undefined
    });
    return true;
  } catch (e) { console.log("Email error: " + e.message); return false; }
}
const clean = (v, n) => String(v || "").trim().slice(0, n);
function isAdmin(req) {
  const real = Buffer.from(process.env.ADMIN_PASSWORD || ""), given = Buffer.from(String(req.headers["x-admin-password"] || ""));
  return real.length > 0 && real.length === given.length && crypto.timingSafeEqual(real, given);
}
module.exports = { db, sendMail, clean, isAdmin };
