import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";

import img_lock from '../../img/icon/lock.png';
import img_cmmt from '../../img/icon/comment.png';

export default function QAList() {
    const navigate = useNavigate();
    const params = useParams();

    const [list, setList] = useState([]);
    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();
        
    // 목록 가져오기
    const fetchList = async () => {
        const res = await requestAPI(`/posts/board/list/qa`); // GET 메소드
        setList(res.rows);
    };

    useEffect(() => {
        fetchList();
    }, []);

    // 화면 이동 (상세)
    const getView = (id, userid, isLocked) => {
        if(isLocked == "Y" && userid != user.user_id){
            if(user.user_type != 'A'){
                alert("비공개 게시글입니다.");
                return ;
            } else {
                navigate("/board/view/qa/"+id);
            }
        } else {
            navigate("/board/view/qa/"+id);
        }
    };

    return (
        <div>
            {isAuth && user.user_type != 'A' ? <Link to="/board/new/qa" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">+ NEW</Link> : ""}
            <table className="table-fixed w-full text-center">
                <colgroup>
                    <col className="w-25" />
                    <col className="w-5" />
                    <col className="w-10" />
                    <col className="w-15" />
                    <col className="w-15" />
                    <col className="w-5" />
                </colgroup>
                <thead className="border-b">
                    <tr>
                        <th className="p-2">제목</th>
                        <th className="p-2"></th>
                        <th className="p-2">작성자</th>
                        <th className="p-2">작성일</th>
                        <th className="p-1">조회수</th>
                        <th className="p-1">좋아요</th>
                    </tr>
                </thead>
                <tbody>
                    {list.map(item => (
                        <tr onClick={() => getView(item.board_id, item.creater, item.is_locked)} key={item.board_id} className="border-b border-gray-300 hover:bg-gray-200">
                            <td className="p-2">
                                <div className="flex items-center justify-center gap-1 truncate overflow-hidden whitespace-nowrap">
                                    {item.is_locked == "Y" ? <img src={img_lock} alt="lock" className="w-4 h-4 mr-2" /> : ""}
                                    {item.title}
                                </div>
                            </td>
                            <td>
                                <div className="flex items-center justify-start gap-1 truncate overflow-hidden whitespace-nowrap">
                                    {item.cnt ? <><img src={img_cmmt} alt="cmmt" className="w-4 h-4 ml-2" />{item.cnt}</> : ""}
                                </div>
                            </td>
                            <td className="p-2">{item.user_name}({item.creater})</td>
                            <td className="p-2">{formatDateOnly(item.created_at)}</td>
                            <td className="p-2">{item.view_count}</td>
                            <td className="p-2">{item.like_count}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
        </div>
    );
}