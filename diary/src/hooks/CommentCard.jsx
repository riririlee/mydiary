import { requestAPI } from "../api/requestAPI";
import { useEffect, useState } from "react";

import { useAuth } from "./AuthContext";
import { useDate } from "./DateContext";

export default function CommentCard({ arrboard }) {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");

    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();

    const fetchComments = async () => {
        try {
            const res = await requestAPI(`/posts/board/comment/list/${arrboard.board_type}/${arrboard.board_id}`);
            setComments(res.rows); 
        } catch (err) {
            console.error("fetch error:", err);
        }
    };

    useEffect(() => {
        fetchComments();
    }, [arrboard.board_id]);

    const handleAddComment = async () => {
        try {
            if (!newComment) {
                alert("댓글을 입력해주세요.");
                return ;
            }

            const res = await requestAPI("/posts/board/comment/new", {
                method: "POST",
                data: {
                    user_id : user.user_id,
                    cmmt: newComment,
                    view_type : arrboard.board_type,
                    view_num : arrboard.board_id
                },
            });
            setNewComment("");
            fetchComments();
        } catch (err) {
            console.error("오류:", err);
        }
    };

    const handleDelComment = async (comment_id) => {
        try {
            if(confirm("삭제하시겠습니까 ?")) {
                const res = await requestAPI("/posts/board/comment/delete", {
                    method: "POST",
                    data: {
                        id: comment_id,
                        user_id : user.user_id
                    },
                });
                alert("삭제되었습니다.");
                fetchComments();
            }
        } catch (err) {
            console.error("오류:", err);
        }
    };

    return (
        <div className="mt-4 border-t pt-4">
            <h3 className="font-semibold mb-2 text-left">comment</h3>
            {comments.length === 0 && <p>no comments.</p>}
            {comments.map((item) => (
                <div key={item.comment_id} className="border-b border-gray-100 p-2 flex items-center space-x-4 text-sm">
                    <span className="font-semibold w-[8ch] text-left">{item.user_id}</span>
                    <span className="flex-1 text-left">{item.comment_content}</span>
                    <span className="text-gray-500">{formatDate(item.created_at)}</span>
                    {user.user_id == item.user_id ?
                        <button onClick={() => handleDelComment(item.comment_id)} className="text-red-600 text-sm">x</button>
                     : ""}
                </div>
            ))}
            {isAuth && user.user_type == 'A' ? 
                <div className="flex mt-2">
                    <input className="w-full border rounded-lg p-1" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="댓글 작성..." />
                    <button onClick={handleAddComment} className="w-20 text-center border border-blue-300 text-blue-300 rounded-lg ml-2 p-1 hover:bg-gray-100">등록</button>
                </div> 
            : ""}
        </div>
    );
}