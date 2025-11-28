import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

/* GET /users?page=1&size=10 */
router.get("/", async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const size = Math.max(parseInt(req.query.size || "10", 10), 1);
  const offset = (page - 1) * size;

  const [[{ total }]] = await pool.query(
    "SELECT COUNT(*) AS total FROM tblusers"
  );
  const [rows] = await pool.query(
    `SELECT userkey, user_id, user_name, password, email, is_deleted, created_at, updated_at
     FROM tblusers
     ORDER BY userkey DESC
     LIMIT ? OFFSET ?`,
    [size, offset]
  );

  res.json({ page, size, total, rows });
});

// 회원 정보
router.get("/userinfo/:key", async (req, res) => {
  const key = req.params.key;
  const [rows] = await pool.query(
    `SELECT userkey, user_id, user_name, password, email
          , SUBSTRING_INDEX(email, '@', 1) as email1, SUBSTRING_INDEX(email, '@', -1) as email2
          , is_deleted, created_at, updated_at
     FROM tblusers
     WHERE userkey = ?`,
    [key]
  );

  const row = rows[0];
  if (!row) return res.status(404).json({ message: "Not found" });
  res.json(row);
});

// 회원 탈퇴/복원 처리
router.post("/isdeluser", async (req, res) => {
  const { updater, is_deleted, userkey } = req.body || {};

  if (!updater)
    return res.status(400).json({ message: "user_id required" });

  const [r] = await pool.query(
    "UPDATE tblusers SET is_deleted = ?, updater = ?, updated_at = now() WHERE userkey = ?",
    [is_deleted, updater, userkey] // 평문 저장(학습용)
  );

  res.status(200).json({
    success: true,
    updated: r.affectedRows,
    message: "상태 업데이트 성공",
  });
});

export default router;
