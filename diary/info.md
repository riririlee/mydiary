# 요약
React, javascript es6, tailwind css
requestAPI
mysql
express


# database 
CREATE TABLE tblusers (
    userkey INT AUTO_INCREMENT PRIMARY KEY,  -- 멤버번호
    user_id VARCHAR(50) NOT NULL,              -- 아이디
    user_name VARCHAR(100) NOT NULL,                -- 이름
    password VARCHAR(255) NOT NULL,            -- 비밀번호
    email VARCHAR(100) NOT NULL,               -- 이메일
    is_deleted VARCHAR(1) DEFAULT 'N',           -- 탈퇴여부 (N: 활성, Y: 탈퇴)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  NOT NULL,  -- 생성일
    updated_at TIMESTAMP -- 수정일
);

CREATE TABLE tbldiary (
    diary_id INT AUTO_INCREMENT PRIMARY KEY,     -- 다이어리번호 (기본키)
    user_id VARCHAR(255) NOT NULL,                      -- 작성자 ID
    title VARCHAR(255) NOT NULL,                 -- 제목
    content LONGTEXT NOT NULL,                       -- 내용
    view_count INT DEFAULT 0,                    -- 조회수 (기본값: 0)
    like_count INT DEFAULT 0,                    -- 좋아요수 (기본값: 0)
    is_deleted VARCHAR(1) DEFAULT 'N',           -- 탈퇴여부 (N: 활성, Y: 탈퇴)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  NOT NULL, -- 생성일 (기본값: 현재 시간)
    updated_at TIMESTAMP -- 수정일 
);

-- 게시판 목록 -> 게시판번호, 게시판종류, 제목, 내용, 중요여부, 삭제여부, 작성자, 작성일, 수정자, 수정일
CREATE TABLE tblboard (
	board_id INT AUTO_INCREMENT PRIMARY KEY,
    board_type VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content LONGTEXT NOT NULL,
    is_impo VARCHAR(1) DEFAULT 'N',                       -- 내용
    view_count INT DEFAULT 0,                    -- 조회수 (기본값: 0)
    like_count INT DEFAULT 0,                    -- 좋아요수 (기본값: 0)
    is_deleted VARCHAR(1) DEFAULT 'N',
    creater VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  NOT NULL,
    updater VARCHAR(255),
    updated_at TIMESTAMP
);

-- 좋아요 목록 -> 좋아요번호, 글타입, 게시글번호, 아이디, 좋아요한 일시
CREATE TABLE tbllike (
    like_id INT AUTO_INCREMENT PRIMARY KEY,  -- 번호
    user_id VARCHAR(50) NOT NULL,            -- 아이디
    view_type VARCHAR(50), 					 -- 글 타입
    view_num int, 							 -- 글번호
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  NOT NULL  -- 생성일
);

# 예시
INSERT INTO `tblusers` (`user_id`, `user_name`, `password`, `email`)
VALUES ('admin', '관리자', '1234', 'admin@mydiary.com');