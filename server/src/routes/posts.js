import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth, requireOwner } from "../middleware/auth.js";

const router = Router();

/* 목록: GET /posts?page=1&size=10&category=Tech&kw=foo */
router.get("/", async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const size = Math.max(parseInt(req.query.size || "12", 10), 1);
  const offset = (page - 1) * size;
  
  const { ad, type, userinfo, searchType, searchWord } = req.query;
  const cond = [];
  const params = [];

  if(type == 'mine'){
    cond.push("td.user_id = ?");
    params.push(userinfo);
  }

  if(searchType == 'all') {
    cond.push("(td.title LIKE ? OR td.content LIKE ?)");
    params.push(`%${searchWord}%`, `%${searchWord}%`);
  } else if(searchType == 'title') {
    cond.push("(td.title LIKE ?)");
    params.push(`%${searchWord}%`);
  } else if(searchType == 'content') {
    cond.push("(td.content LIKE ?)");
    params.push(`%${searchWord}%`);
  }

  if(ad != 'Y'){
    // 일반 유저
    cond.push("td.is_deleted = 'N'");
  }

  const where = cond.length ? ` WHERE ${cond.join(" AND ")}` : " WHERE 1=1 ";

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM tbldiary td ${where}`,
    params
  );

  const totalPages = Math.ceil(total / size);

  const [rows] = await pool.query(
    `SELECT td.diary_id, td.user_id, tu.user_name
      , td.title, td.content
      , td.view_count, td.like_count, td.is_locked, td.is_deleted
      , td.created_at, td.updated_at
     FROM tbldiary td
      LEFT OUTER JOIN tblusers tu ON td.user_id = tu.user_id 
       ${where}
     ORDER BY td.diary_id DESC
      LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );

  res.json({ page, size, total, totalPages, rows });
});

/* 단건 조회: GET /posts/:id */
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const user_id = req.query.user_id;

  const [dup] = await pool.query(
    "UPDATE tbldiary SET view_count = view_count + 1 WHERE diary_id=?",
    [id]
  );

  if (dup.length == 0){
    return res.status(409).json({ message: "Diary id is wrong" });
  }

  const [rows] = await pool.query(
    `SELECT diary_id, user_id, title, content, view_count, like_count, is_locked, is_deleted
          , created_at, updated_at
     FROM tbldiary p
     WHERE p.diary_id = ?`,
    [id]
  );
  const row = rows[0];
  if (!row) return res.status(404).json({ message: "Not found" });

  // 해당 글의 전체 좋아요 수 
  const [cnt] = await pool.query(
    `SELECT COUNT(like_id) as cnt 
     FROM tbllike 
     WHERE view_type = 'diary' AND view_num = ?`,
    [id]
  );
  const likeCount = cnt[0].cnt;

  // 로그인된 사용자의 해당 글 좋아요 여부 확인
  const [tf] = await pool.query(
    `SELECT CASE WHEN COUNT(like_id) > 0 THEN 1 ELSE 0 END as tf
     FROM tbllike
     WHERE view_type = 'diary'
       AND view_num = ?
       AND user_id = ?`,
    [id, user_id]
  );
  const isLiked = tf[0].tf === 1;

  res.json({row, like: {count: likeCount, isLiked: isLiked}});
});

/* 생성: POST /posts (로그인 필요) */
router.post("/", requireAuth, async (req, res) => {
  const { user_id, title, content, lock } = req.body || {};
  if (!title || !content)
    return res.status(400).json({ message: "title, content required" });

  const userId = req.user.user_id;
  const [r] = await pool.query(
    "INSERT INTO tbldiary (user_id, title, content, is_locked) VALUES (?, ?, ?, ?)",
    [user_id, title, content, lock]
  );
  res.status(201).json({ user_id: r.user_id });
});

/* 소유자 조회 유틸 */
async function getPostOwnerId(req) {
  const id = req.params.user_id
  const [rows] = await pool.query("SELECT user_id FROM tbldiarys WHERE user_id=?", [
    id,
  ]);
  return rows[0]?.user_id || null;
}

/* 수정: PUT /posts/:id (소유자만) */
router.put(
  "/:id",
  // requireAuth,
  // requireOwner(getPostOwnerId),
  async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { title, content, lock } = req.body || {};
    if (!title || !content)
      return res
        .status(400)
        .json({ message: "title/content required" });

    await pool.query(
      "UPDATE tbldiary SET title=?, content=?, is_locked=?, updated_at = now() WHERE diary_id=?",
      [title, content, lock, id]
    );
    res.json({ ok: true });
  }
);

/* 삭제: DELETE /posts/:id (소유자만) is_deleted를 Y로 업데이트처리 */
router.delete(
  "/:id",
  // requireAuth,
  // requireOwner(getPostOwnerId),
  async (req, res) => {
    const id = parseInt(req.params.id, 10);
    await pool.query("UPDATE tbldiary SET is_deleted = 'Y', updated_at = now() WHERE diary_id=?", [id]);
    // await pool.query("DELETE FROM tbldiary WHERE diary_id=?", [id]);
    res.json({ ok: true });
  }
);

router.post("/isdeldairy", async (req, res) => {
  const { updater, is_deleted, diaryid } = req.body || {};

  if (!updater)
    return res.status(400).json({ message: "user_id required" });

  const [r] = await pool.query(
    "UPDATE tbldiary SET is_deleted = ?, updater = ?, updated_at = now() WHERE diary_id = ?",
    [is_deleted, updater, diaryid] // 평문 저장(학습용)
  );

  res.status(200).json({
    success: true,
    updated: r.affectedRows,
    message: "상태 업데이트 성공",
  });
});

// 게시판 목록
router.get("/board/list/:type", async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const size = Math.max(parseInt(req.query.size || "10", 10), 1);
  const offset = (page - 1) * size;
  
  // notice 목록은 admin인 경우는 비공개글 까지 전부 목록에 출력
  // 일반유저일 경우 비공개글 안보이게
  // qa인 경우에는 유저등급 상관없이 모두 나오게

  const { user_type, searchType, searchWord } = req.query;
  const type = req.params.type;
 
  const params = [];
  const cond = [];

  if(type == 'notice' && user_type != 'A'){
    cond.push("AND tb.is_locked = 'N'");
  }

  if(searchType == 'all') {
    cond.push("AND (tb.title LIKE ? OR tb.content LIKE ?)");
    params.push(`%${searchWord}%`, `%${searchWord}%`);
  } else if(searchType == 'title') {
    cond.push("AND (tb.title LIKE ?)");
    params.push(`%${searchWord}%`);
  } else if(searchType == 'content') {
    cond.push("AND (tb.content LIKE ?)");
    params.push(`%${searchWord}%`);
  }
  
  const where = cond.length ? ` ${cond} ` : "";

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM tblboard tb WHERE tb.is_deleted = 'N' AND tb.board_type = ? ${where}`,
    [type, ...params]
  );

  const totalPages = Math.ceil(total / size);

  const [rows] = await pool.query(
    `SELECT tb.board_id, tb.board_type, tb.title, tb.content, tb.is_impo, tb.is_locked, tb.is_deleted
          , tb.creater, tu.user_name, tb.created_at, tb.updater, tb.updated_at, tb.view_count, tb.like_count
          , tc.cnt
     FROM tblboard tb
      LEFT OUTER JOIN tblusers tu ON tb.creater = tu.user_id
      LEFT OUTER JOIN (
        SELECT view_type, view_num, count(comment_id) AS cnt 
        FROM tblcomment 
        WHERE is_deleted = 'N'
        GROUP BY view_type, view_num
      ) tc ON tb.board_type = tc.view_type AND tb.board_id = tc.view_num
     WHERE tb.is_deleted = 'N'
       AND tb.board_type = ?
       ${where}
     ORDER BY tb.is_impo desc, tb.board_id DESC
     LIMIT ? OFFSET ?`,
    [type, ...params, size, offset]
  );

  res.json({ page, size, total, totalPages, rows });
});

// 게시판 작성 POST  (로그인 필요)
router.post("/board/new/:type", requireAuth, async (req, res) => {
  const board_type = req.params.type;
  const { user_id, title, content, is_impo, is_locked } = req.body || {};

  if (!title || !content)
    return res.status(400).json({ message: "title, content required" });

  const userId = req.user.user_id;
  const [r] = await pool.query(
    "INSERT INTO tblboard (board_type, title, content, is_impo, is_locked, creater) VALUES (?, ?, ?, ?, ?, ?)",
    [board_type, title, content, is_impo, is_locked, user_id]
  );
  res.status(201).json({ user_id: r.user_id });
});

// 게시판 상세
router.get("/board/view/:type/:id", async (req, res) => {
  const type = req.params.type;
  const id = parseInt(req.params.id, 10);
  const user_id = req.query.user_id;

  const [dup] = await pool.query(
    `UPDATE tblboard 
     SET view_count = view_count + 1 
     WHERE is_deleted = 'N' AND board_type=? AND board_id=?`,
    [type, id]
  );

  if (dup.length == 0){
    return res.status(409).json({ message: "Board id is wrong" });
  }

  const [rows] = await pool.query(
    `SELECT board_id, board_type, title, content, is_impo, is_locked, is_deleted
          , creater, created_at, updater, updated_at, view_count, like_count
     FROM tblboard
     WHERE is_deleted = 'N'
       AND board_type = ?
       AND board_id= ?
    `,
    [type, id]
  );

  // 해당 글의 전체 좋아요 수 
  const [cnt] = await pool.query(
    `SELECT COUNT(like_id) as cnt 
     FROM tbllike 
     WHERE view_type = ? AND view_num = ?`,
    [type, id]
  );
  const likeCount = cnt[0].cnt;

  // 로그인된 사용자의 해당 글 좋아요 여부 확인
  const [tf] = await pool.query(
    `SELECT CASE WHEN COUNT(like_id) > 0 THEN 1 ELSE 0 END as tf
     FROM tbllike
     WHERE view_type = ?
       AND view_num = ?
       AND user_id = ?`,
    [type, id, user_id]
  );
  const isLiked = tf[0].tf === 1;

  const row = rows[0];
  if (!row) return res.status(404).json({ message: "Not found" });

  res.json({row, like: {count: likeCount, isLiked: isLiked}});
});

// 게시판 삭제 DELETE (소유자만) is_deleted를 Y로 업데이트처리 */
router.delete("/board/:type/:id",
  // requireAuth,
  // requireOwner(getPostOwnerId),
  async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const type = req.params.type;

    await pool.query("UPDATE tblboard SET is_deleted = 'Y', updated_at = now() WHERE board_type=? AND board_id = ?", [type, id]);
    // await pool.query("DELETE FROM tblboard WHERE board_id=?", [id]);
    res.json({ ok: true });
  }
);

// 게시판 수정
router.put(
  "/board/edit/:type/:id",
  // requireAuth,
  // requireOwner(getPostOwnerId),
  async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const board_type = req.params.type;
    const { user_id, title, content, is_impo, is_locked } = req.body || {};
        
    if (!title || !content)
    return res.status(400).json({ message: "title, content required" });

    await pool.query(
      `UPDATE tblboard 
       SET title=?,
          content=?,
          is_impo=?,
          is_locked=?,
          updater=?,
          updated_at = now()
       WHERE board_type=? AND board_id = ?
      `,
      [title, content, is_impo, is_locked, user_id, board_type, id]
    );
    res.json({ ok: true });
  }
);

// 오늘 작성된 다이어리
router.post("/today", async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const size = Math.max(parseInt(req.query.size || "10", 10), 1);
  const offset = (page - 1) * size;
  
  const { today } = req.body || {};
  
  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM tbldiary WHERE is_deleted = 'N' AND created_at = ? `,
    [today]
  );

  const totalPages = Math.ceil(total / size);

  const [rows] = await pool.query(
    `SELECT diary_id, user_id, title, content, view_count, like_count, is_locked, is_deleted
          , created_at, updated_at
     FROM tbldiary
     WHERE is_deleted = 'N'
       AND created_at LIKE concat(?, '%')
     LIMIT ? OFFSET ?`,
    [today, size, offset]
  );

  res.json({ page, size, total, totalPages, rows });
});

// 좋아요 처리
router.post("/like/:type/:id", requireAuth, async (req, res) => {
  const type = req.params.type;
  const id = parseInt(req.params.id, 10);
  const { user_id } = req.body || {};

  if (!user_id)
    return res.status(400).json({ message: "user_id required" });

  const [r] = await pool.query(
    "INSERT INTO tbllike (user_id, view_type, view_num, created_at) VALUES (?, ?, ?, now())",
    [user_id, type, id]
  );
  
  let queryStr = "";
  let params = [];

  if (type == "diary") {
    queryStr = "UPDATE tbldiary SET like_count = like_count + 1 WHERE diary_id = ?";
    params = [id];
  } else if (type == "notice" || type == "qa") {
    queryStr = "UPDATE tblboard SET like_count = like_count + 1 WHERE board_type = ? AND board_id = ?";
    params = [type, id]; 
  }

  const [dup] = await pool.query(queryStr, params);

  if (dup.length == 0){
    return res.status(409).json({ message: "id is wrong" });
  }

  res.status(201).json({ user_id: r.user_id });
});

// 좋아요 취소처리
router.post("/dislike/:type/:id", requireAuth, async (req, res) => {
  const type = req.params.type;
  const id = parseInt(req.params.id, 10);
  const { user_id } = req.body || {};

  if (!user_id)
    return res.status(400).json({ message: "user_id required" });

  const [r] = await pool.query(
    `DELETE
     FROM tbllike
     WHERE view_type = ?
       AND view_num = ?
       AND user_id = ?`,
    [type, id, user_id]
  );

  let queryStr = "";
  let params = [];

  if (type == "diary") {
    queryStr = "UPDATE tbldiary SET like_count = like_count - 1 WHERE diary_id = ?";
    params = [id];
  } else if (type == "notice" || type == "qa") {
    queryStr = "UPDATE tblboard SET like_count = like_count - 1 WHERE board_type = ? AND board_id = ?";
    params = [type, id]; 
  }

  const [dup] = await pool.query(queryStr, params);

  if (dup.length == 0){
    return res.status(409).json({ message: "id is wrong" });
  }

  res.status(201).json({ user_id: r.user_id });
});

// 내가 쓴 다이어리
router.post("/mydiarylist", async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const size = Math.max(parseInt(req.query.size || "10", 10), 1);
  const offset = (page - 1) * size;
  
  const { user_id } = req.body || {};
  
  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM tbldiary WHERE is_deleted = 'N' AND user_id = ? `,
    [user_id]
  );

  const totalPages = Math.ceil(total / size);

  const [rows] = await pool.query(
    `SELECT diary_id, user_id, title, content, view_count, like_count, is_locked, is_deleted
          , created_at, updated_at
     FROM tbldiary
     WHERE is_deleted = 'N'
       AND user_id = ?
     LIMIT ? OFFSET ?`,
    [user_id, size, offset]
  );

  res.json({ page, size, total, totalPages, rows });
});

// 내가 쓴 게시글 (notice, qa 등)
router.post("/myboardlist", async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const size = Math.max(parseInt(req.query.size || "10", 10), 1);
  const offset = (page - 1) * size;
  
  const { user_id } = req.body || {};
  
  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM tblboard WHERE is_deleted = 'N' AND creater = ?`,
    [user_id]
  );

  const totalPages = Math.ceil(total / size);

  const [rows] = await pool.query(
    `SELECT tb.board_id, tb.board_type, tb.title, tb.content, tb.is_impo, tb.is_locked, tb.is_deleted
          , tb.creater, tu.user_name, tb.created_at, tb.updater, tb.updated_at, tb.view_count, tb.like_count
          , tc.cnt
     FROM tblboard tb
      LEFT OUTER JOIN tblusers tu ON tb.creater = tu.user_id
      LEFT OUTER JOIN (
        SELECT view_type, view_num, count(comment_id) AS cnt 
        FROM tblcomment
        WHERE is_deleted = 'N'
        GROUP BY view_type, view_num
      ) tc ON tb.board_type = tc.view_type AND tb.board_id = tc.view_num
     WHERE tb.is_deleted = 'N'
       AND tb.creater = ?
     ORDER BY tb.board_id DESC
     LIMIT ? OFFSET ?`,
    [user_id, size, offset]
  );

  res.json({ page, size, total, totalPages, rows });
});

// 내가 좋아요한 글
router.post("/mylikelist", async (req, res) => {
  const page = Math.max(parseInt(req.query.page || "1", 10), 1);
  const size = Math.max(parseInt(req.query.size || "10", 10), 1);
  const offset = (page - 1) * size;
  
  const { user_id } = req.body || {};

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(like_id) AS total FROM tbllike WHERE user_id = ?`,
    [user_id]
  );

  const totalPages = Math.ceil(total / size);

  const [rows] = await pool.query(
    `SELECT t.like_id, t.user_id, t.view_type, t.view_num, t.liked_at, t.id, t.title, t.creater, t.posted_at
     FROM (
      SELECT li.like_id, li.user_id, li.view_type, li.view_num, li.created_at AS liked_at
           , di.diary_id AS id, di.title, di.user_id AS creater, di.created_at AS posted_at
      FROM tbllike li
        LEFT OUTER JOIN tbldiary di ON li.view_num = di.diary_id
      WHERE li.view_type = 'diary'
        AND li.user_id = ?
      UNION ALL
      SELECT li.like_id, li.user_id, li.view_type, li.view_num, li.created_at AS liked_at
           , bo.board_id AS id, bo.title, bo.creater, bo.created_at AS posted_at
      FROM tbllike li
        LEFT OUTER JOIN tblboard bo ON li.view_num = bo.board_id
      WHERE li.view_type != 'diary'
        AND li.user_id = ?
    ) AS t 
    ORDER BY t.liked_at DESC
    LIMIT ? OFFSET ?`,
    [user_id, user_id, size, offset]
  );

  res.json({ page, size, total, totalPages, rows });
});

router.put(
  "/:type/chkdelete",
  // requireAuth,
  // requireOwner(getPostOwnerId),
  async (req, res) => {
    const type = req.params.type;
    const { user_id, chkid } = req.body || {};

    if (!chkid || chkid.length === 0) return res.status(400).json({ message: "삭제할 ID가 없습니다." });
    if (!user_id) return res.status(400).json({ message: "user_id required" });

    const ids = chkid.map(() => "?").join(",");

    let queryStr = "";
    let params = "";

    if (type == "diary") {
      queryStr = `UPDATE tbldiary 
        SET is_deleted = 'Y',
            updated_at = now()
        WHERE diary_id IN (${ids})
      `;
      params = [...chkid];
    } else if (type == "board") {
      queryStr = `UPDATE tblboard
        SET is_deleted = 'Y',
            updater = ?,
            updated_at = now()
        WHERE board_id IN (${ids})
      `;
      params = [user_id, ...chkid];
    } else if (type == "user") {
      queryStr = `UPDATE tblusers
        SET is_deleted = 'Y',
            updater = ?,
            updated_at = now()
        WHERE userkey IN (${ids})
      `;
      params = [user_id, ...chkid];
    }

    const [dup] = await pool.query(queryStr, params);

    if (dup.length == 0){
      return res.status(409).json({ message: "id is wrong" });
    }

    res.json({ ok: true });
  }
);

// comment 목록
router.get("/board/comment/list/:type/:id", async (req, res) => {
  const type = req.params.type;
  const id = parseInt(req.params.id, 10);

  const [rows] = await pool.query(
    `SELECT comment_id, user_id, comment_content, view_type, view_num
          , is_deleted, created_at, updater, updated_at
     FROM tblcomment
     WHERE is_deleted = 'N'
       AND view_type = ?
       AND view_num = ?
     ORDER BY created_at DESC
    `,
    [type, id]
  );

  res.json({ rows });
});

// comment 작성
router.post("/board/comment/new", requireAuth, async (req, res) => {
  const { user_id, cmmt, view_type, view_num } = req.body || {};

  if (!cmmt || !view_type || !view_num )
    return res.status(400).json({ message: "cmmt, view_type, view_num required" });

  const [r] = await pool.query(
    "INSERT INTO tblcomment (user_id, comment_content, view_type, view_num) VALUES (?, ?, ?, ?)",
    [user_id, cmmt, view_type, view_num]
  );

  res.status(201).json({ user_id: r.user_id });
});

router.post(
  "/board/comment/delete",
  // requireAuth,
  // requireOwner(getPostOwnerId),
  async (req, res) => {
    const { id, user_id } = req.body || {};
    await pool.query("UPDATE tblcomment SET is_deleted = 'Y', updater = ?, updated_at = now() WHERE comment_id=?", [user_id, id]);
    // await pool.query("DELETE FROM tbldiary WHERE diary_id=?", [id]);
    res.json({ ok: true });
  }
);

export default router;
