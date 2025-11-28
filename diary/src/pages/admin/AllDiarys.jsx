import { useNavigate } from "react-router-dom";
import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect } from "react";

import { useDate } from "../../hooks/DateContext";

import img_lock from '../../img/icon/lock.png';

export default function AllDiarys() {
    const navigate = useNavigate();
    const [list, setList] = useState([]);

    const { formatDate, formatDateOnly } = useDate();

    const goback = () => {
        navigate('/admin');
    };

    const fetchDiarys = async () => {
        const res = await requestAPI("/posts?ad=Y"); // GET 메소드
        setList(res.rows);
    };

    useEffect(() => {
        fetchDiarys();
    }, []);

    return (
        <div>
            <div className="min-h-[70vh]">
                <table className="table-fixed w-full text-center">
                    <colgroup>
                        <col className="w-5" />
                        <col className="w-30" />
                        <col className="w-15" />
                        <col className="w-10" />
                        <col className="w-5" />
                        <col className="w-5" />
                        <col className="w-10" />
                        <col className="w-5" />
                    </colgroup>
                    <thead className="border-b">
                        <tr>
                            <th className="p-2"></th>
                            <th className="p-2">제목</th>
                            <th className="p-2">작성자</th>
                            <th className="p-2">작성일</th>
                            <th className="p-1">조회수</th>
                            <th className="p-1">좋아요</th>
                            <th className="p-2">삭제여부</th>
                            <th className="p-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.map(item => (
                            <tr key={item.diary_id} className="border-b border-gray-300 hover:bg-gray-200">
                                <td className="p-2">
                                    <input type="checkbox" />
                                </td>
                                <td className="p-2">
                                    <div className="flex items-center justify-center gap-1 truncate overflow-hidden whitespace-nowrap">
                                        {item.is_locked == "Y" ? <img src={img_lock} alt="lock" className="w-4 h-4 mr-2" /> : ""}
                                        {item.title}
                                    </div>
                                </td>
                                <td className="p-2">{item.user_name}({item.user_id})</td>
                                <td className="p-2">{formatDateOnly(item.created_at)}</td>
                                <td className="p-2">{item.view_count}</td>
                                <td className="p-2">{item.like_count}</td>
                                <td className="p-2">{item.is_deleted}</td>
                                <td className="p-2">관리</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="flex">
                <button onClick={goback} className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-200">뒤로가기</button>
            </div>
        </div>
    );
}