import { useNavigate } from "react-router-dom";
import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect, useRef } from "react";

import { useDate } from "../../hooks/DateContext";
import { useAuth } from "../../hooks/AuthContext";
import PageNav from "../../hooks/PageNav";

import img_view_cnt from "../../img/icon/view.png";
import img_heart_on from '../../img/icon/heart-on.png';
import img_lock from '../../img/icon/lock.png';

function Modal({ onModalClose, id }) {
    const { formatDate } = useDate();
    const [diary, setDiary] = useState({});
    const { user } = useAuth();

    const fetchDiary = async (e) => {
        try {
            const res = await requestAPI(`/posts/${id}`); // GET 메소드
            setDiary(res.row);
        } catch (err) {
            console.error("fetchDiary 오류", err);
        }
        // 게시글의 토탈 좋아요 숫자
        // 로그인한 사용자가 좋아요한 내역이 있는지 체크 -> 있으면 true, 없으면 false
    };
    
    useEffect(() => {
        fetchDiary();
    }, [id]);

    const handleDelete = async (isDeleted) => {
        let msg = "";
        let isDel = "";
        if(isDeleted == "N") {
            msg = "삭제처리 하시겠습니까 ?";
            isDel = "Y";
        } else {
            msg = "복원처리 하시겠습니까 ?";
            isDel = "N";
        }

        if(confirm(msg)) {
            try {
                const res = await requestAPI("/posts/isdeldairy", {
                    method: "POST",
                    data: { updater : user.user_id
                        , is_deleted : isDel
                        , diaryid : diary.diary_id },
                });
                fetchDiary();
            } catch (err) {
                console.error("오류:", err);
            }
        }
    };

    return (
        <div onClick={onModalClose} className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50">
            <div onClick={(e) => e.stopPropagation()} className="bg-white p-10 rounded-xl border-4 border-gray-700 shadow-2xl w-1/2 max-w-3xl text-left flex flex-col h-3/4">
                <h2 className="text-3xl font-bold mb-4 flex items-center">
                    {diary.is_locked == "Y" ? <img src={img_lock} alt="lock" className="w-5 h-5 mr-2" /> : ""}
                    {diary.title}
                </h2>
                <div className="text-[12pt] text-gray-500 space-x-5">
                    <span className="flex items-center">
                        <span>{diary.user_id}</span>
                        <span className="ml-5">
                            {formatDate(diary.created_at)}
                            {diary.updated_at ? (<span className="ml-3">(최종수정일 : {formatDate(diary.updated_at)})</span>) : ''}
                        </span>
                        <img src={img_view_cnt} alt="view" className="w-5 h-5 m-2" /> {diary.view_count}
                        <img src={img_heart_on} alt="like" className="w-4 h-4 m-2" />{diary.like_count}
                    </span>
                </div>
                <div className="p-6 overflow-y-auto flex-1">
                    <p className="mb-6 text-gray-700">{diary.content}</p>
                </div>
                <div className="flex justify-between items-center mt-6">
                    <button onClick={() => handleDelete(diary.is_deleted)} className="w-20 border rounded-lg border-red-600 text-red-600 font-blod p-1 mr-2 hover:bg-gray-200">
                        {diary.is_deleted == 'N' ?  '삭제' : '복원' }
                    </button>
                    <button onClick={onModalClose} className="w-20 border-gray-600 border rounded-lg font-blod p-1 mr-2 hover:bg-gray-400">
                        닫기
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function AllDiarys() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPage] = useState(1);
    const [list, setList] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [openId, setOpenId] = useState(null);
    const [chkId, setChkId] = useState([]);

    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();

    const selectRef = useRef(null);
    const inputRef = useRef(null);

    const goback = () => {
        navigate('/admin');
    };

    const fetchDiarys = async (options = {}) => {
        const { page = 1, searchType, searchWord } = options;
        const params = { page };

        if (searchType && searchWord) {
            params.searchType = searchType;
            params.searchWord = searchWord;
        }
        params.ad = 'Y';

        const res = await requestAPI("/posts", {
            method: "GET",
            params
        });  // GET 메소드
        setList(res.rows);
        setTotalPage(res.totalPages);
        setPage(page);
    };

    useEffect(() => {
        fetchDiarys();
    }, []);

    useEffect(() => {
        if (isModalOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "auto";
        }
    }, [isModalOpen]);

    const handleModalClose = () => {
        fetchDiarys();          // 닫을 때 리스트 갱신
        setIsModalOpen(false); // 모달 닫기
    };

    const handleSearch = () => {
        const st = selectRef.current.value;
        const sw = inputRef.current.value.trim();
        fetchDiarys({ page: 1, searchType: st, searchWord: sw });
    };

    const handlePageChange = (nextPage) => {
        fetchDiarys({
            page: nextPage,
            searchType: selectRef.current.value,
            searchWord: inputRef.current.value.trim()
        });
    };

    // checkbox
    const allchk = list.length > 0 && chkId.length === list.length;
    const handleAllChk = (checked) => {
        if (checked) {
            setChkId(list.map((row) => row.diary_id));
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

    // 체크된 다이어리 삭제처리
    const handleChkDelete = async () => {
        try {
            if(chkId.length == 0) {
                alert("선택된 게시글이 없습니다.");
                return ;
            } else {
                if(confirm("삭제하시겠습니까 ?")) {
                    const diary = await requestAPI('/posts/diary/chkdelete', {
                        method: "PUT",
                        data: {
                            user_id : user.user_id,
                            chkid : chkId
                        },
                    });
                    fetchDiarys();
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
            <div className="min-h-[70vh]">
                <div className="flex p-2 space-x-2 items-stretch justify-end">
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
                            <th className="p-2">
                                <input type="checkbox" checked={allchk} onChange={(e) => handleAllChk(e.target.checked)} />
                            </th>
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
                                    <input type="checkbox" checked={chkId.includes(item.diary_id)} onChange={(e) => handleChk(item.diary_id, e.target.checked)} />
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
                                <td className="p-2">
                                    <button onClick={() => {setIsModalOpen(true); setOpenId(item.diary_id);}}>
                                        관리
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex w-full mt-5 items-center">
                <div className="flex-1 text-left">
                    <button onClick={handleChkDelete} className="w-20 text-center border border-red-300 text-red-300 rounded m-2 p-1 hover:bg-gray-200">선택삭제</button>
                </div>
                <div className="flex-1 text-center">
                    <PageNav page={page} totalPages={totalPages} onChange={handlePageChange} />
                </div>
                <div className="flex-1 text-right">
                    <button onClick={goback} className="w-20 text-center border rounded m-2 p-1 hover:bg-gray-200">뒤로가기</button>
                </div>
            </div>

            {isModalOpen && <Modal onModalClose={handleModalClose} id={openId} />}
        </div>
    );
}