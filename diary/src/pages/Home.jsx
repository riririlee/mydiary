import { requestAPI } from "../api/requestAPI";
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../hooks/AuthContext";
import { useDate } from "../hooks/DateContext";

import img_lock from '../img/icon/lock.png';

export default function Home() {
    const navigate = useNavigate();

    const [list, setList] = useState([]);
    const [diary, setDairy] = useState([]);

    const { isAuth, user } = useAuth();
    const { getCurrentDateOnly, formatDateOnly } = useDate();
    
    // 목록 가져오기
    const fetchList = async () => {
        const res = await requestAPI(`/posts/board/list/notice`); // GET 메소드
        setList(res.rows);
    };

    const todaydate = getCurrentDateOnly();
    const fetchDiary = async () => {
        const diary = await requestAPI(`/posts/today`, {
            method: "POST",
            data: {
                today: todaydate
            },
        });
        setDairy(diary.rows);
    };

    useEffect(() => {
        fetchList();
        fetchDiary();
    }, []);
    
    // 글자 처리
    const getTruncatedText = (text, length) => {
        if(text == null || text == 'undefined'){
            return '';
        }
        return text.slice(0, length); // 10자까지 자르기
    };

    // 화면 이동 (상세)
    const getViewBoard = (type, btype, id) => {
        navigate("/board/view/"+btype+"/"+id);
    };

    const getViewDiary = (isLocked, id, userid) => {
        if(isLocked == "Y" && (user.user_id == null || userid != user.user_id)){
            alert("비공개 일기장입니다.");
            return ;
        } else {
            navigate("/diary/view/"+id);
        }
    };

    return (
        <div className="flex w-full min-h-screen">
            <div className="border-r min-w-1/2">
                <div className="text-center font-bold text-2xl px-3 pt-3 underline">notice</div>
                <div className="px-3">
                    <div className="text-right mb-3 -mt-3">
                        <Link to='/notice' className="bg-gray-300 cursor-pointer">+more</Link>
                    </div>
                    <table className="table-fixed w-full text-center">
                        <colgroup>
                            <col className="w-10" />
                            <col className="w-25" />
                            <col className="w-10" />
                            <col className="w-15" />
                        </colgroup>
                        <thead className="border-b">
                            <tr>
                                <th className="p-2"></th>
                                <th className="p-2">제목</th>
                                <th className="p-2">작성자</th>
                                <th className="p-2">작성일</th>
                            </tr>
                        </thead>
                        <tbody>
                            {list.map((item, idx) => (                                
                                <tr onClick={() => getViewBoard('board', item.board_type, item.board_id)} key={idx} className="border-b border-gray-300 hover:bg-gray-200 cursor-pointer">
                                    <td className="p-2">
                                        {item.is_impo == 'Y' ? (
                                            <span className="rounded bg-red-500 text-white font-bold p-1">공지</span>
                                        ) : (
                                            <span>{idx+1}</span>
                                        )}
                                    </td>
                                    <td className="p-2 truncate overflow-hidden whitespace-nowrap">{item.title}</td>
                                    <td className="p-2">{item.creater}</td>
                                    <td className="p-2">{formatDateOnly(item.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="min-w-1/2">
                <div className="text-center font-bold text-2xl px-3 pt-3 underline">today's diary</div>
                <div className="px-3">
                    <div className="text-right mb-3 -mt-3">
                        <Link to='/diarylist' className="bg-gray-300 cursor-pointer">+more</Link>
                    </div>
                    <table className="table-fixed w-full text-center">
                        <colgroup>
                            <col className="w-10" />
                            <col className="w-25" />
                            <col className="w-10" />
                            <col className="w-15" />
                        </colgroup>
                        <thead className="border-b">
                            <tr>
                                <th className="p-2"></th>
                                <th className="p-2">제목</th>
                                <th className="p-2">작성자</th>
                                <th className="p-2">조회수</th>
                            </tr>
                        </thead>
                        <tbody>
                            {diary.length > 0 ? (
                                diary.map((item, index) => (
                                    <tr onClick={() => getViewDiary(item.is_locked, item.diary_id, item.user_id)} key={index} className="border-b border-gray-300 hover:bg-gray-200">
                                        <td className="p-2">{index+1}</td>
                                        <td className="p-2">
                                            <div className="flex items-center justify-center gap-1 truncate overflow-hidden whitespace-nowrap">
                                                {item.is_locked == "Y" ? <img src={img_lock} alt="lock" className="w-3 h-3 mr-2" /> : ""}
                                                {item.title}
                                            </div>
                                        </td>
                                        <td className="p-2">{item.user_id}</td>
                                        <td className="p-2">{item.view_count}</td>
                                    </tr>
                                ))
                            ) : (
                                <>
                                    <tr>
                                        <td colSpan={4} className="py-3">오늘의 다이어리가 없습니다.</td>
                                    </tr>
                                </>
                            )}
                            
                            {/* {diary.map((item, index) => (
                                    <tr  className="border-b border-gray-300 hover:bg-gray-200">
                                        <td className="p-2">{index+1}</td>
                                        <td className="p-2 truncate overflow-hidden whitespace-nowrap">{item.title}</td>
                                        <td className="p-2">{item.user_id}</td>
                                        <td className="p-2">{item.view_count}</td>
                                    </tr>
                                ))} */}
                            
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}