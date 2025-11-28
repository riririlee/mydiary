import { requestAPI } from "../../api/requestAPI";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";

import img_heart_off from '../../img/icon/heart-off.png';
import img_heart_on from '../../img/icon/heart-on.png';
import img_lock from '../../img/icon/lock.png';

export default function View() {
    const param = useParams();
    const navigate = useNavigate();
    
    const [diary, setDiary] = useState({});
    const [like, setLike] = useState({count:0, isLiked:false}); // 로그인사용자자의 좋아요 여부, 토탈 좋아요

    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();

    const goback = () => {
        navigate(-1);
    };

    // 상세 가져오기
    const fetchDiary = async (e) => {
        try {
            const params = user.user_id ? { user_id: user.user_id } : {}; // user_id가 없으면 빈 객체
            const res = await requestAPI(`/posts/${param.id}`, {
                method: "GET",
                params
            }); // GET 메소드
            setDiary(res.row);
            setLike(res.like);
        } catch (err) {
            console.error("fetchDiary 오류", err);
        }
        
        // 게시글의 토탈 좋아요 숫자
        // 로그인한 사용자가 좋아요한 내역이 있는지 체크 -> 있으면 true, 없으면 false
    };
    
     useEffect(() => {
        fetchDiary();
    }, [param.id]);

    // 삭제처리
    const handleDelete = async () => {
        
        if(confirm("삭제하시겠습니까 ? ")){
            try {
                const diary = await requestAPI(`/posts/${param.id}`, {
                    method: "DELETE",
                });

                if (!diary.ok) {
                    const errorData = await diary.json();
                    // alert("try : ", errorData.message);
                    alert("삭제 하는 것에 오류가 생겼습니다.");
                    return;
                } else {
                    alert("삭제가 완료되었습니다.");
                    navigate('/diarylist');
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
                    await requestAPI(`/posts/dislike/diary/${param.id}`, {
                        method: "POST",
                        data: { user_id: userid },
                    });
                } else {
                    await requestAPI(`/posts/like/diary/${param.id}`, {
                        method: "POST",
                        data: { user_id: userid },
                    });
                }

                fetchDiary(); // 좋아요 수 + isLiked 다시 가져오기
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
            <div className="p-2 text-center items-center">
                <div className="font-semibold flex-1 text-2xl lg:text-3xl flex items-center gap-2 justify-center">
                    {diary.is_locked == "Y" ? <img src={img_lock} alt="lock" className="w-5 h-5 mr-2" /> : ""}
                    {diary.title}
                </div>
            </div>
            <div className="flex space-x-3 px-4">
                <div className="text-[10pt] text-gray-500">{diary.user_id}</div>
                <div className="flex-grow"></div>
                <div className="text-[10pt] text-gray-500">조회수 : {diary.view_count}</div>
                <div className="text-[10pt] text-gray-500">
                    작성일 : {formatDate(diary.created_at)}
                    {diary.updated_at ? (<span className="ml-3">(수정일 : {formatDate(diary.updated_at)})</span>) : ''}
                </div>
            </div>
            <div className="p-2 text-center min-h-[60vh]">
                <div className="border-t mb-4 pt-4 min-h-100">{diary.content}</div>
            </div>
            <div className="flex items-center gap-1 justify-center">
                <button onClick={handleLike}>
                    {like.isLiked ? <img src={img_heart_on} alt="like" className="w-6 h-6 object-contain" />
                        : <img src={img_heart_off} alt="like" className="w-6 h-6 object-contain" />}
                </button>
                <span className="text-sm leading-none">{like.count}</span>
            </div>

            {user.user_id !== diary.user_id ? (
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
                        {/* <Link to="/diarylist" className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-100">목록</Link> */}
                        <div className="flex-grow"></div>
                        <button onClick={handleDelete} className="w-20 text-center border border-red-300 text-red-300 rounded m-2 p-1 hover:bg-gray-100">삭제</button>
                        <Link to={`/diary/edit/${param.id}`} className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-100">수정</Link>
                    </div>
                </>
            )}
        </div>
    );
}