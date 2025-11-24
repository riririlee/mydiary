import { useNavigate } from "react-router-dom";
import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect } from "react";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";

export default function MyLikeList() {
    const navigate = useNavigate();
    const [list, setList] = useState([]);
    
    const { isAuth, user } = useAuth();
        const { formatDate, formatDateOnly } = useDate();

    const goback = () => {
        navigate('/myhome');
    };

    const fetchLikes = async () => {
        const res = await requestAPI("/posts/mylikelist", {
            method: "POST",
            data: {
                user_id: user.user_id
            }
        });
        setList(res.rows);
    };

    useEffect(() => {
        fetchLikes();
    }, []);

    const getView = (type, id) => {
        let url = "";

        if(type == 'diary'){
            url = "/diary/view/" + id; // /diary/view/16
        } else {
            url = "/board/view/" + type + "/" + id; // /board/view/qa/10  /board/view/notice/3
        }

        navigate(url);
    };

    return (
        <div>
            <div className="border-b border-gray-300 text-center font-bold text-xlg p-3">My Like List</div>
            <div className="min-h-[70vh]">
                <table className="table-fixed w-full text-center">
                    <colgroup>
                        <col className="w-10" />
                        <col className="w-35" />
                        <col className="w-10" />
                        <col className="w-15" />
                        <col className="w-15" />
                    </colgroup>
                    <thead className="border-b">
                        <tr>
                            <th className="p-2">종류</th>
                            <th className="p-2">제목</th>
                            <th className="p-2">작성자</th>
                            <th className="p-2">게시글 작성일</th>
                            <th className="p-2">좋아요 실행일</th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.map(item => (
                            <tr key={item.like_id} onClick={() => getView(item.view_type, item.id)}  className="border-b border-gray-300 hover:bg-gray-200">
                                <td className="p-2">
                                    {item.view_type == "qa" ? "Q&A" : item.view_type}
                                </td>
                                <td className="p-2 truncate overflow-hidden whitespace-nowrap">{item.title}</td>
                                <td className="p-2">{item.creater}</td>
                                <td className="p-2">{formatDateOnly(item.posted_at)}</td>
                                <td className="p-2">{formatDateOnly(item.liked_at)}</td>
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