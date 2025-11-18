import { requestAPI } from "../../api/requestAPI";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";

export default function New() {
    const navigate = useNavigate();
    const { isAuth, user } = useAuth();

    // if(!isAuth) {
    //     alert("로그인 후 이용 가능합니다.");
    //     navigate("/login");
    //     return ;
    // }

    const [diary, setDiary] = useState({title:"", content:""});
    const [form, setForm] = useState({title:"", content:""});
    
    let now = new Date();
    let year = now.getFullYear();
    let month = ("0" + (now.getMonth() + 1)).slice(-2);
    let date = ("0" + now.getDate()).slice(-2);

    const formattedDate = year + '-' + month + '-' + date;

    const titleRef = useRef();
    const contentRef = useRef();
    
    const onChange = (e) => {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
    };

    const goback = (e) => {
        e.preventDefault();
        navigate("/diarylist");
    }

    const handleSubmit = async () => {
        const title = titleRef.current.value;
        const content = contentRef.current.value;

        if(title == '' || title == null){
            alert("제목을 입력해주세요.");
            titleRef.current.focus();
            return ;
        } else if(content == '' || content == null){
            alert("내용을 입력해주세요.");
            contentRef.current.focus();
            return ;
        }

        const diary = await requestAPI("/posts", {
            method: "POST",
            data: {
                user_id : user.user_id,
                title: title,
                content: content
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
                    <p className="mt-2 p-1">제목 : <input type="text" ref={titleRef} name="title" className="border rounded min-w-165 p-1" /></p>                    
                    <p className="mt-2 mb-2 p-1">날짜 : {formattedDate}</p>
                    <p className="mt-2 mb-2 p-1">작성자 : {user.user_name}({user.user_id})</p>
                </div>
                <textarea name="content" ref={contentRef} className="border rounded m-2 min-h-100 p-1" />
            </div>
            <div className="flex space-x-2 mr-2 mb-5">
                <div className="flex-grow"></div>
                <button onClick={goback} className="w-20 border rounded-lg font-blod p-1 hover:bg-gray-200">취소</button>
                <button onClick={handleSubmit} className="w-20 border rounded-lg font-blod p-1 hover:bg-gray-200">저장</button>
            </div>
        </div>
    );    
}