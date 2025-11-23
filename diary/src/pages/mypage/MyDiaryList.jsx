import { useNavigate } from "react-router-dom";
import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect } from "react";

import { useAuth } from "../../hooks/AuthContext";

import img_lock from '../../img/icon/lock.png';

export default function MyDiaryList() {
    const navigate = useNavigate();
    const { isAuth, user } = useAuth();
    const [list, setList] = useState([]);
        
    const goback = () => {
        navigate('/myhome');
    };

    const fetchDiarys = async () => {
        const res = await requestAPI("/posts/mydiarylist", {
            method: "POST",
            data: {
                user_id: user.user_id
            }
        });
        setList(res.rows);
    };

    useEffect(() => {
        fetchDiarys();
    }, []);

    const openView = (id) => {
        navigate("/diary/view/" + id);
    };

    // 글자 처리
    const getTruncatedText = (text, length) => {
        if(text == null || text == 'undefined'){
            return '';
        }
        return text.slice(0, length); // 10자까지 자르기
    };

    const getSliceText = (text, length) => {
        return text.slice(0, length) + '...'; // 10자까지 자르기  + "..."
    };

    return (        
        <div>
            <div className="border-b border-gray-300 text-center font-bold text-xlg p-3">My Diary List</div>
            <div className="min-h-[70vh]">
                <table className="table-fixed w-full text-center">
                    <colgroup>
                        <col className="w-5" />
                        <col className="w-30" />
                        <col className="w-10" />
                        <col className="w-20" />
                        <col className="w-20" />
                        <col className="w-5" />
                        <col className="w-5" />
                    </colgroup>
                    <thead className="border-b">
                        <tr>
                            <th className="p-2"></th>
                            <th className="p-2">제목</th>
                            <th className="p-2">작성자</th>
                            <th className="p-2">작성일</th>
                            <th className="p-2">최종수정일</th>
                            <th className="p-1">조회수</th>
                            <th className="p-1">좋아요</th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.map(item => (
                            <tr key={item.diary_id} onClick={() => openView(item.diary_id)} className="border-b border-gray-300 hover:bg-gray-200">
                                <td className="p-2">
                                    <input type="checkbox" />
                                </td>
                                <td className="p-2">
                                    <div className="flex items-center justify-center gap-1 truncate overflow-hidden whitespace-nowrap">
                                        {item.is_locked == "Y" ? <img src={img_lock} alt="lock" className="w-4 h-4 mr-2" /> : ""}
                                        {item.title}
                                    </div>
                                </td>
                                <td className="p-2">{item.user_id}</td>
                                <td className="p-2">{getTruncatedText(item.created_at, 10)}</td>
                                <td className="p-2">{getTruncatedText(item.updated_at, 10)}</td>
                                <td className="p-2">{item.view_count}</td>
                                <td className="p-2">{item.like_count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex">
                <button onClick={goback} className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-100">뒤로가기</button>
            </div>
        </div>
    );
}