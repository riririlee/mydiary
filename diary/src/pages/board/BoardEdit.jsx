import { requestAPI } from "../../api/requestAPI";
import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";

export default function BoardEdit() {
    const navigate = useNavigate();
    const params = useParams();

    const [form, setForm] = useState({});
    const { isAuth, user } = useAuth();
    const { formatDate, getCurrentDateOnly } = useDate();
        
    const titleRef = useRef(null);
    const contentRef = useRef(null);
    const impoRef = useRef(null); // 공지여부
    const lockRef = useRef(null); // 공개여부

    const fetchForm = async () => {
        const res = await requestAPI(`/posts/board/view/${params.type}/${params.id}`); // GET 메소드
        setForm(res.row);
    };
        
    useEffect(() => {
        fetchForm();
    }, [params.id]);
        
    const onChange = (e) => {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
    };

    const goback = (e) => {
        e.preventDefault();
        navigate(`/${params.type}`);
    }

    const handleSubmit = async () => {
        const title = titleRef.current.value;
        const content = contentRef.current.value;
        const lock = lockRef.current.querySelector('input[name="lock"]:checked');
        const lockVal = lock ? lock.value : null;

        let impo = null;
        let impoVal = "N";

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

        if(params.type == 'notice') {
            // 공지여부 확인하기
            impo = impoRef.current.querySelector('input[name="impo"]:checked');
            impoVal = impo ? impo.value : "N";
            if(impoVal  == '' || impoVal == null) {
                alert("공지여부를 확인해주세요.");
                impoRef.current.focus();
                return;
            }
        }

        const board = await requestAPI(`/posts/board/edit/${params.type}/${params.id}`, {
            method: "PUT",
            data: {
                user_id : user.user_id,
                title: title,
                content: content,
                is_impo: impoVal,
                is_locked: lockVal
            },
        });

        if(!board || board == null) {
            alert("저장 하는 것에 오류가 생겼습니다.");
            return ;
        } else {
            alert("저장이 완료되었습니다.");
            navigate(`/${params.type}`);
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-col">
                <div className="border-b space-x-2 m-1">
                    <p className="mt-2 p-1">제목 : <input type="text" ref={titleRef} defaultValue={form.title} name="title" className="border rounded min-w-165 p-1" /></p>                    
                    <p className="mt-2 mb-2 p-1">날짜 : {getCurrentDateOnly()} (최종수정일 : {form.updated_at ? formatDate(form.updated_at) : formatDate(form.created_at)})</p>
                    <p className="mt-2 mb-2 p-1">작성자 : {form.creater}</p>
                    {params.type == 'notice' ? (
                        <div ref={impoRef}>
                        <p className="mt-2 mb-2 p-1">
                            공지여부
                            <label className="px-2">
                                <input type="radio" name="impo" value="Y" checked={form.is_impo == 'Y' ? true : false} onChange={(e) => setForm({ ...form, is_impo: e.target.value })}/>
                                <span className="px-1">Y</span>
                            </label>
                            <label className="px-1">
                                <input type="radio" name="impo" value="N" checked={form.is_impo == 'N' ? true : false} onChange={(e) => setForm({ ...form, is_impo: e.target.value })}/>
                                <span className="px-1">N</span>
                            </label>
                        </p>
                        </div>
                    ): ''}
                    <div ref={lockRef}>
                        <p className="mt-2 mb-2 p-1">
                            공개여부
                            <label className="px-2">
                                <input type="radio" name="lock" value="N" checked={form.is_locked == 'N' ? true : false} onChange={(e) => setForm({ ...form, is_locked: e.target.value })}/>
                                <span className="px-1">공개</span>
                            </label>
                            <label className="px-2">
                                <input type="radio" name="lock" value="Y" checked={form.is_locked == 'Y' ? true : false} onChange={(e) => setForm({ ...form, is_locked: e.target.value })}/>
                                <span className="px-1">비공개</span>
                            </label>
                        </p>
                    </div>
                </div>
                <textarea name="content" ref={contentRef} defaultValue={form.content} className="border rounded m-2 min-h-100 p-1" />
            </div>
            <div className="flex space-x-2 mr-2 mb-5">
                <div className="flex-grow"></div>
                <button onClick={goback} className="w-20 border rounded-lg font-blod p-1 hover:bg-gray-200">취소</button>
                <button onClick={handleSubmit} className="w-20 border rounded-lg font-blod p-1 hover:bg-gray-200">저장</button>
            </div>
        </div>
    );
}