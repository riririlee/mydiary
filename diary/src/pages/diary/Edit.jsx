import { requestAPI } from "../../api/requestAPI";
import { useEffect } from "react";
import { useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useDate } from "../../hooks/DateContext";

export default function Edit() {
    const navigate = useNavigate();
    const param = useParams();
    const [diary, setDiary] = useState({});

    const { formatDate, getCurrentDateOnly } = useDate();

    const titleRef = useRef(null);
    const contentRef = useRef(null);
    const lockRef = useRef(null);
    
    const goback = (e) => {
        e.preventDefault();
        navigate("/diarylist");
    }
    const fetchDiary = async () => {
        const res = await requestAPI(`/posts/${param.id}`); // GET 메소드
        setDiary(res.row);
    };
        
    useEffect(() => {
        fetchDiary();
    }, [param.id]);

    const handleSubmit = async () => {
        const title = titleRef.current.value;
        const content = contentRef.current.value;
        const lock = lockRef.current.querySelector('input[name="lock"]:checked');
        const lockVal = lock ? lock.value : null;

        if(title == '' || title == null){
            alert("제목을 입력해주세요.");
            titleRef.current.focus();
            return ;
        } else if(content == '' || content == null){
            alert("내용을 입력해주세요.");
            contentRef.current.focus();
            return ;
        } else if(lockVal == '' || lockVal == null) {
            alert("공개여부를 설정해주세요.");
            return ;
        }

        const diary = await requestAPI(`/posts/${param.id}`, {
            method: "PUT",
            data: {
                title: title,
                content: content,
                lock: lockVal
            },
        });

        if(!diary || diary == null) {
            alert("저장 하는 것에 오류가 생겼습니다.");
            return ;
        } else {
            alert("저장이 완료되었습니다.");
            navigate('/diarylist');
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-col">
                <div className="border-b space-x-2 m-1">
                    <p className="mt-2 p-1">제목 : <input type="text" ref={titleRef} name="title" className="border rounded min-w-165 p-1" defaultValue={diary.title} /></p>                    
                    <p className="mt-2 mb-2 p-1">날짜 : {getCurrentDateOnly()} (최종수정일 : {diary.updated_at ? formatDate(diary.updated_at) : formatDate(diary.created_at)})</p>
                    <p className="mt-2 mb-2 p-1">작성자 : {diary.user_id}</p>
                    <div ref={lockRef}>
                        <p className="mt-2 mb-2 p-1">
                            공개여부
                            <label className="px-2">
                                <input type="radio" name="lock" value="N" checked={diary.is_locked == 'N' ? true : false} onChange={(e) => setDiary({ ...diary, is_locked: e.target.value })}/>
                                <span className="px-1">공개</span>
                            </label>
                            <label className="px-2">
                                <input type="radio" name="lock" value="Y" checked={diary.is_locked == 'Y' ? true : false} onChange={(e) => setDiary({ ...diary, is_locked: e.target.value })}/>
                                <span className="px-1">비공개</span>
                            </label>
                        </p>
                    </div>
                </div>
                <textarea name="content" ref={contentRef} className="border rounded m-2 min-h-100 p-1" defaultValue={diary.content} />
            </div>
            <div className="flex space-x-2 mr-2 mb-5">
                <div className="flex-grow"></div>
                <button onClick={goback} className="w-20 border rounded-lg font-blod p-1 hover:bg-gray-200">취소</button>
                <button onClick={handleSubmit} className="w-20 border rounded-lg font-blod p-1 hover:bg-gray-200">저장</button>
            </div>
        </div>
    );
}