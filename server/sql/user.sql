CREATE TABLE tblusers (
    userkey INT AUTO_INCREMENT PRIMARY KEY,  -- 멤버번호
    user_id VARCHAR(50) NOT NULL,              -- 아이디
    user_name VARCHAR(100) NOT NULL,                -- 이름
    password VARCHAR(255) NOT NULL,            -- 비밀번호
    email VARCHAR(100) NOT NULL,               -- 이메일
    user_type VARCHAR(1) DEFAULT 'U',              -- 유저등급(일반회원:U, 관리자:A)
    is_deleted VARCHAR(1) DEFAULT 'N',           -- 탈퇴여부 (N: 활성, Y: 탈퇴)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  NOT NULL,  -- 생성일
    updater VARCHAR(50), -- 수정자
    updated_at TIMESTAMP -- 수정일
);