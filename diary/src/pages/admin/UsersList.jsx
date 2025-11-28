import { useNavigate } from "react-router-dom";
import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect } from "react";

import { useDate } from "../../hooks/DateContext";

export default function UsersList() {
    const navigate = useNavigate();
    const [list, setList] = useState([]);
    
    const { formatDate, formatDateOnly } = useDate();

    const goback = () => {
        navigate('/admin');
    };

    const fetchUsers = async () => {
        const res = await requestAPI("/users"); // GET 메소드
        setList(res.rows);
    };

    useEffect(() => {
        fetchUsers();
    }, []);
    
    return (
        <div className="w-full">
            <div className="min-h-[70vh]">
                <table className="table-fixed w-full text-center">
                    <colgroup>
                        <col className="w-5" />
                        <col className="w-10" />
                        <col className="w-15" />
                        <col className="w-20" />
                        <col className="w-20" />
                        <col className="w-10" />
                        <col className="w-10" />
                    </colgroup>
                    <thead className="border-b">
                        <tr>
                            <th className="p-2"></th>
                            <th className="p-2">ID</th>
                            <th className="p-2">이름</th>
                            <th className="p-2">이메일</th>
                            <th className="p-2">가입일</th>
                            <th className="p-2">탈퇴여부</th>
                            <th className="p-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {list.map(item => (
                            <tr key={item.userkey} className="border-b border-gray-300 hover:bg-gray-200">
                                <td className="p-2">
                                    <input type="checkbox" />
                                </td>
                                <td className="p-2">{item.user_id}</td>
                                <td className="p-2">{item.user_name}</td>
                                <td className="p-2">{item.email}</td>
                                <td className="p-2">{formatDate(item.created_at)}</td>
                                <td className="p-2">{item.is_deleted}</td>
                                <td className="p-2">
                                    <button>관리</button>
                                </td>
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