import { requestAPI } from "../../api/requestAPI";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";

export default function BoardView() {
    const navigate = useNavigate();
    const params = useParams();
    const [board, setBoard] = useState({});
    
    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();
    
    // 상세 가져오기
    const fetchBoard = async (e) => {
        const res = await requestAPI(`/posts/board/view/${params.type}/${params.id}`); // GET 메소드
        setBoard(res);
    };
        
    useEffect(() => {
        fetchBoard();
    }, [params.id]);

    const goback = (e) => {
        e.preventDefault();
        // navigate(`/${params.type}`);
        navigate(-1);
    };

    // 삭제
    const handleDelete = async () => {
        if(confirm("삭제하시겠습니까?")){
            try {
                const board = await requestAPI(`/posts/board/${params.type}/${params.id}`, {
                    method: "DELETE",
                });

                if (!board.ok) {
                    const errorData = await board.json();
                    alert("삭제 하는 것에 오류가 생겼습니다.");
                    return;
                } else {
                    alert("삭제가 완료되었습니다.");
                    navigate(`/${params.type}`);
                }
                    
            } catch (error) {
                alert('알 수 없는 오류가 발생했습니다.');
            }
        }
    };

    // 수정
    const handleEdit = () => {
        // board/edit/:type/:id
    };

    return (
        <div className="bg-white rounded-lg space-y-2">
            <div className="p-2 text-center">
                <div className="font-semibold flex-1 text-2xl lg:text-3xl">{board.title}</div>
            </div>
            <div className="flex space-x-3 px-4">
                <div className="text-[10pt] text-gray-500">{board.creater}</div>
                <div className="flex-grow"></div>
                <div className="text-[10pt] text-gray-500">조회수 : {board.view_count}</div>
                <div className="text-[10pt] text-gray-500">
                    작성일 : {formatDate(board.created_at)} 
                    {board.updated_at ? <> (최종수정일 : {formatDate(board.updated_at)})</> : '' }
                </div>
            </div>
            <div className="p-2 text-center">
                <div className="border-t mb-4 pt-4 min-h-100">{board.content}</div>
            </div>

            {user.user_id !== board.creater ? (
                <>
                    <div className="flex">
                        <div className="flex-grow"></div>
                        <div onClick={goback} className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-100">목록</div>
                    </div>
                </>
            ) : (
                <>
                    <div className="flex">
                        <div onClick={goback} className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-100">목록</div>
                        <div className="flex-grow"></div>
                        <div onClick={handleDelete} className="w-20 text-center border border-red-300 text-red-300 rounded m-2 p-1 hover:bg-gray-100">삭제</div>
                        <Link to={`/board/edit/${params.type}/${params.id}`} className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-100">수정</Link>
                    </div>
                </>
            )}
        </div>
    );
}