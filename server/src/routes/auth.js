import { Router } from "express";
import { pool } from "../db.js";
import jwt from "jsonwebtoken";

const router = Router();
const cookieName = process.env.COOKIE_NAME;

function setTokenCookie(res, payload) {
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES,
  });
  res.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false, // 로컬 http 개발용. 배포시 true(HTTPS)
    maxAge: 7 * 24 * 3600 * 1000,
  });
}

/* 회원가입 */
router.post("/register", async (req, res) => {
  const { user_id, password, user_name, email } = req.body || {};
  if (!user_id || !password || !user_name || !email)
    return res.status(400).json({ message: "user_id, password, user_name, email required" });

  const [dup] = await pool.query("SELECT user_id FROM tblusers WHERE user_id=?", [
    user_id,
  ]);
  if (dup.length)
    return res.status(409).json({ message: "ID already exists" });

  const [r] = await pool.query(
    "INSERT INTO tblusers (user_id, password, user_name, email) VALUES (?, ?, ?, ?)",
    [user_id, password, user_name, email] // 평문 저장(학습용)
  );

  const payload = { user_id: r.user_id, email, user_name };
  setTokenCookie(res, payload);
  res.status(201).json(payload);
});

/* 로그인 */
router.post("/login", async (req, res) => {
  const { user_id, password } = req.body || {};
  const [rows] = await pool.query(
    `SELECT userkey, user_id, user_name, password, email, user_type, is_deleted, created_at, updated_at
     FROM tblusers
     WHERE is_deleted = 'N' AND user_id = ?`,
    [user_id]
  );
  const user = rows[0];
  if (!user || user.password !== password) 
    return res.status(401).json({ message: "Invalid credentials" });

  const payload = { user_id: user.user_id, user_type:user.user_type, email: user.email, user_name: user.user_name };
  setTokenCookie(res, payload);
  res.json(payload);
});

/* 내 정보 */
router.get("/me", async (req, res) => {
  try {
    const token = req.signedCookies?.[cookieName] || req.cookies?.[cookieName];
    if (!token) return res.json(null);
    const p = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ user_id: p.user_id, email: p.email, user_name: p.user_name });
  } catch {
    res.json(null);
  }
});

/* 마이페이지 */
router.get("/mypage/:id", async (req, res) => {
  const id = req.params.id;
  const [rows] = await pool.query(
    `SELECT userkey, user_id, user_name, password, email, SUBSTRING_INDEX(email, '@', 1) as email1, SUBSTRING_INDEX(email, '@', -1) as email2, is_deleted, created_at, updated_at
     FROM tblusers
     WHERE user_id = ?`,
    [id]
  );
  const row = rows[0];
  if (!row) return res.status(404).json({ message: "Not found" });
  res.json(row);
});

/* 정보 수정 */
router.post("/editinfo", async (req, res) => {
  const { user_id, password, user_name, email } = req.body || {};
  if (!user_id || !password || !user_name || !email)
    return res.status(400).json({ message: "user_id, password, user_name, email required" });

  const [r] = await pool.query(
    "UPDATE tblusers SET user_name = ?, password = ?, email = ?, updater = ?, updated_at = now() WHERE user_id = ?",
    [user_name, password, email, user_id, user_id] // 평문 저장(학습용)
  );

  const payload = { user_id: r.user_id, email, user_name };
  setTokenCookie(res, payload);
  res.status(201).json(payload);
});

/* 회원 탈퇴 */
router.post("/deleteinfo", async (req, res) => {
  const { user_id } = req.body || {};
  if (!user_id )
    return res.status(400).json({ message: "user_id required" });

  const [r] = await pool.query(
    "UPDATE tblusers SET is_deleted = 'Y', updated_at = now() WHERE user_id = ?",
    [user_id] // 평문 저장(학습용)
  );

  const payload = { user_id: r.user_id };
  setTokenCookie(res, payload);
  res.status(201).json(payload);
});

/* 로그아웃 */
router.post("/logout", (req, res) => {
  res.clearCookie(cookieName, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
  });
  res.json({ ok: true });
});

export default router;
