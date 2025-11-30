import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";
import PageNav from "../../hooks/PageNav";

import img_lock from '../../img/icon/lock.png';
import img_cmmt from '../../img/icon/comment.png';

export default function QAList() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPage] = useState(1);
    const [list, setList] = useState([]);

    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const usertype = searchParams.get("ad");

    const selectRef = useRef(null);
    const inputRef = useRef(null);

    // 목록 가져오기
    const fetchList = async (options = {}) => {
        const { page = 1, searchType, searchWord } = options;
        const params = { page };

        if (searchType && searchWord) {
            params.searchType = searchType;
            params.searchWord = searchWord;
        }

        const res = await requestAPI(`/posts/board/list/qa`, {
            method: "GET",
            params
        }); // GET 메소드
        setList(res.rows);
        setTotalPage(res.totalPages);
        setPage(page);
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

    const goback = () => {
        navigate('/admin');
    };

    const handleSearch = () => {
        const st = selectRef.current.value;
        const sw = inputRef.current.value.trim();
        fetchList({ page: 1, searchType: st, searchWord: sw });
    };

    const handlePageChange = (nextPage) => {
        fetchList({
            page: nextPage,
            searchType: selectRef.current.value,
            searchWord: inputRef.current.value.trim()
        });
    };

    return (
        <div>
            <div className="min-h-[70vh]">
                <div className="flex p-2 space-x-2 items-stretch">
                    {isAuth && user.user_type != 'A' ? <Link to="/board/new/qa" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">+ NEW</Link> : ""}
                    <div className="flex-grow"></div>
                    <select ref={selectRef}>
                        <option value="all">전체</option>
                        <option value="title">제목</option>
                        <option value="content">내용</option>
                    </select>
                    <input type="text" ref={inputRef} className="border rounded-lg p-1" />
                    <button onClick={() => handleSearch()} className="w-15 border rounded-lg text-center font-blod p-1 hover:bg-gray-200">검색</button>
                </div>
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
            <div className="flex mt-5 items-center">
                <div className="flex justify-center flex-grow">
                    <PageNav page={page} totalPages={totalPages} onChange={handlePageChange} />
                </div>
                {isAuth && user.user_type == 'A' && usertype == 'Y' ? <>
                    <button onClick={goback} className="w-20 text-center border rounded p-1 hover:bg-gray-200">뒤로가기</button>
                    </> : ""
                }
            </div>
        </div>
    );
}