import { requestAPI } from "../../api/requestAPI";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";

import CommentCard from "../../hooks/CommentCard";
import img_heart_off from '../../img/icon/heart-off.png';
import img_heart_on from '../../img/icon/heart-on.png';
import img_lock from '../../img/icon/lock.png';

export default function BoardView() {
    const navigate = useNavigate();
    const param = useParams();
    const [board, setBoard] = useState({});
    const [like, setLike] = useState({count:0, isLiked:false}); // 로그인사용자자의 좋아요 여부, 토탈 좋아요
    
    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();
    
    // 상세 가져오기
    const fetchBoard = async (e) => {
        try {
            const params = user.user_id ? { user_id: user.user_id } : {}; // user_id가 없으면 빈 객체
            const res = await requestAPI(`/posts/board/view/${param.type}/${param.id}`, {
                method: "GET",
                params
            }); // GET 메소드
            setBoard(res.row);
            setLike(res.like);
        } catch (error) {
            console.error("fetchBoard 오류", err);
        }
    };
        
    useEffect(() => {
        fetchBoard();
    }, [param.id]);

    const goback = (e) => {
        e.preventDefault();
        // navigate(`/${param.type}`);
        navigate(-1);
    };

    // 삭제
    const handleDelete = async () => {
        if(confirm("삭제하시겠습니까?")){
            try {
                const board = await requestAPI(`/posts/board/${param.type}/${param.id}`, {
                    method: "DELETE",
                });

                if (!board.ok) {
                    const errorData = await board.json();
                    alert("삭제 하는 것에 오류가 생겼습니다.");
                    return;
                } else {
                    alert("삭제가 완료되었습니다.");
                    navigate(`/${param.type}`);
                }
                    
            } catch (error) {
                alert('알 수 없는 오류가 발생했습니다.');
            }
        }
    };

    const handleLike = async () => {
        try {
            const userid = user.user_id;
            if(userid != null && userid != ""){
                const liketf = like.isLiked;
                // 현재 true이면 좋아요한 상태, false면 좋아요가 아닌 상태
                if(liketf) {
                    await requestAPI(`/posts/dislike/${param.type}/${param.id}`, {
                        method: "POST",
                        data: { user_id: userid },
                    });
                } else {
                    await requestAPI(`/posts/like/${param.type}/${param.id}`, {
                        method: "POST",
                        data: { user_id: userid },
                    });
                }

                fetchBoard(); // 좋아요 수 + isLiked 다시 가져오기
            } else {
                alert("로그인한 사용자만 가능합니다. 로그인해주세요.");
                return false;
            }
            
        } catch (err) {
            console.error("좋아요 오류:", err);
        }        
    };

    return (
        <div className="bg-white rounded-lg space-y-2">
            <div className="p-2 text-center">
                <div className="font-semibold flex-1 text-2xl lg:text-3xl flex items-center gap-2 justify-center">
                    {board.is_locked == "Y" ? <img src={img_lock} alt="lock" className="w-5 h-5 mr-2" /> : ""}
                    {board.title}
                </div>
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
            <div className="flex items-center gap-1 justify-center">
                <button onClick={handleLike}>
                    {like.isLiked ? <img src={img_heart_on} alt="like" className="w-6 h-6 object-contain" />
                        : <img src={img_heart_off} alt="like" className="w-6 h-6 object-contain" />}
                </button>
                <span className="text-sm leading-none">{like.count}</span>
            </div>
            
            {board.board_type == 'qa' ?
                <div className="p-2 text-center">
                    <CommentCard arrboard={board} />
                </div>
            : ""}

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
                        <Link to={`/board/edit/${param.type}/${param.id}`} className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-100">수정</Link>
                    </div>
                </>
            )}
        </div>
    );
}