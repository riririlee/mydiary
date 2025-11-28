CREATE TABLE tbldiary (
    diary_id INT AUTO_INCREMENT PRIMARY KEY,     -- 다이어리번호 (기본키)
    user_id VARCHAR(255) NOT NULL,                      -- 작성자 ID
    title VARCHAR(255) NOT NULL,                 -- 제목
    content LONGTEXT NOT NULL,                       -- 내용
    view_count INT DEFAULT 0,                    -- 조회수 (기본값: 0)
    like_count INT DEFAULT 0,                    -- 좋아요수 (기본값: 0)
    is_locked VARCHAR(1) DEFAULT 'N'			 -- 잠금여부 (N: 공개, Y: 비공개)
    is_deleted VARCHAR(1) DEFAULT 'N',           -- 삭제여부 (N: 활성, Y: 삭제)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  NOT NULL, -- 생성일 (기본값: 현재 시간)
    updater VARCHAR(50), -- 수정자
    updated_at TIMESTAMP -- 수정일 
);