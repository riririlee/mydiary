import { useNavigate } from "react-router-dom";
import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect, useRef } from "react";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";

import img_lock from '../../img/icon/lock.png';
import img_cmmt from '../../img/icon/comment.png';

export default function MyBoardList() {
    const navigate = useNavigate();
    const [list, setList] = useState([]);
    const [chkId, setChkId] = useState([]);
    
    const { isAuth, user } = useAuth();
    const { formatDateOnly } = useDate();
        
    const goback = () => {
        navigate('/myhome');
    };

    const fetchBoard = async () => {
        const res = await requestAPI("/posts/myboardlist", {
            method: "POST",
            data: {
                user_id: user.user_id
            }
        });
        setList(res.rows);
    };

    useEffect(() => {
        fetchBoard();
    }, []);

    const openView = (type, id) => {
        navigate("/board/view/" + type + "/" + id);
    };

    // checkbox
    const allchk = list.length > 0 && chkId.length === list.length;
    const handleAllChk = (checked) => {
        if (checked) {
            setChkId(list.map((row) => row.board_id));
        } else {
            setChkId([]);
        }
    };

    const handleChk = (id, checked) => {
        if (checked) {
            setChkId((prev) => [...prev, id]);
        } else {
            setChkId((prev) => prev.filter((i) => i !== id));
        }
    };

    // 체크된 게시글 삭제처리
    const handleChkDelete = async () => {
        try {
            if(chkId.length == 0) {
                alert("선택된 게시글이 없습니다.");
                return ;
            } else {
                if(confirm("삭제하시겠습니까 ?")) {
                    const diary = await requestAPI('/posts/board/chkdelete', {
                        method: "PUT",
                        data: {
                            user_id : user.user_id,
                            chkid : chkId
                        },
                    });
                    fetchBoard();
                    alert("완료되었습니다.");
                    setChkId([]);
                }
            }
        } catch (err) {
            console.error("오류:", err);
        }        
    };

    return (    
        <div>
            <div className="border-b border-gray-300 text-center font-bold text-xlg p-3">My Board List</div>
            <div className="min-h-[70vh]">
                <table className="table-fixed w-full text-center">
                    <colgroup>
                        <col className="w-5" />
                        <col className="w-5" />
                        <col className="w-30" />
                        <col className="w-5" />
                        <col className="w-15" />
                        <col className="w-10" />
                        <col className="w-10" />
                        <col className="w-5" />
                        <col className="w-5" />
                    </colgroup>
                    <thead className="border-b">
                        <tr>
                            <th className="p-2">
                                <input type="checkbox" checked={allchk} onChange={(e) => handleAllChk(e.target.checked)} />
                            </th>
                            <th className="p-2">종류</th>
                            <th className="p-2">제목</th>
                            <th className="p-2"></th>
                            <th className="p-2">작성자</th>
                            <th className="p-2">작성일</th>
                            <th className="p-2">최종수정일</th>
                            <th className="p-1">조회수</th>
                            <th className="p-1">좋아요</th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.map(item => (
                            <tr key={item.board_id} onClick={(e) => {if (e.target.type === "checkbox") return; openView(item.board_type, item.board_id)}} className="border-b border-gray-300 hover:bg-gray-200">
                                <td className="p-2">
                                    <input type="checkbox" checked={chkId.includes(item.board_id)} onChange={(e) => handleChk(item.board_id, e.target.checked)} />
                                </td>
                                <td className="p-2">
                                    {item.board_type == "qa" ? "Q&A" : item.board_type}
                                </td>
                                <td className="p-2">
                                    <div className="flex items-center justify-center gap-1 truncate overflow-hidden whitespace-nowrap">
                                        {item.is_locked == "Y" ? <img src={img_lock} alt="lock" className="w-4 h-4 mr-2" /> : ""}                                                                        
                                        {item.title}
                                    </div>
                                </td>
                                <td className="p-2">
                                    <div className="flex items-center justify-start gap-1 truncate overflow-hidden whitespace-nowrap">
                                        {item.cnt ? <><img src={img_cmmt} alt="cmmt" className="w-4 h-4 ml-2" />{item.cnt}</> : ""}
                                    </div>
                                </td>
                                <td className="p-2">{item.user_name}({item.creater})</td>
                                <td className="p-2">{formatDateOnly(item.created_at, 10)}</td>
                                <td className="p-2">{formatDateOnly(item.updated_at, 10)}</td>
                                <td className="p-2">{item.view_count}</td>
                                <td className="p-2">{item.like_count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex">
                <button onClick={handleChkDelete} className="w-20 text-center border border-red-300 text-red-300 rounded m-2 p-1 hover:bg-gray-200">선택삭제</button>
                <div className="flex-grow"></div>
                <button onClick={goback} className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-200">뒤로가기</button>
            </div>
        </div>
    );
}