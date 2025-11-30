import { useNavigate } from "react-router-dom";
import { requestAPI } from "../../api/requestAPI";
import { useState, useRef, useEffect } from "react";

import { useDate } from "../../hooks/DateContext";
import { useAuth } from "../../hooks/AuthContext";
import PageNav from "../../hooks/PageNav";

import img_chk_on from "../../img/icon/chk-on.png";
import img_chk_off from "../../img/icon/chk-off.png";

function Modal({ onModalClose, id }) {
    const [info, setInfo] = useState([]);
    const { user } = useAuth();

    const nameRef = useRef(null);
    const emailRef = useRef(null);
    const email2Ref = useRef(null);

    const fetchInfo = async () => {
        const res = await requestAPI(`/users/userinfo/${id}`); // GET 메소드
        setInfo(res);
    };

    useEffect(() => {
        fetchInfo();
    }, [id]);

    const handleDelete = async (isDeleted) => {
        let msg = "";
        let isDel = "";
        if(isDeleted == "N") {
            msg = "탈퇴처리 하시겠습니까 ?";
            isDel = "Y";
        } else {
            msg = "복원처리 하시겠습니까 ?";
            isDel = "N";
        }

        if(confirm(msg)) {
            try {
                const res = await requestAPI("/users/isdeluser", {
                    method: "POST",
                    data: { updater : user.user_id
                        , is_deleted : isDel
                        , userkey : info.userkey },
                });
                fetchInfo();
            } catch (err) {
                console.error("오류:", err);
            }
        }
    };
    
    // const handleModify = () => {};    

    return (
        <div onClick={onModalClose} className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50">
            <div onClick={(e) => e.stopPropagation()} className="bg-white p-10 rounded-xl border-4 border-gray-700 shadow-2xl w-1/3 max-w-3xl text-left flex flex-col h-3/5">
                <h2 className="text-3xl font-bold mb-4 flex items-center">회원정보</h2>
                <div className="text-[12pt] text-gray-500 space-x-5">
                    <table className="table-fixed">
                        <tbody>
                            <tr>
                                <th className="w-20 p-3 text-right text-md">아이디</th>
                                <td className="w-50 p-3 text-left">
                                    {info.user_id}
                                </td>
                            </tr>
                            <tr>
                                <td className="w-20 p-3 text-right font-bold text-md">이름</td>
                                <td className="w-50 p-3 text-left">
                                    {info.user_name}
                                </td>
                            </tr>
                            <tr>
                                <td className="w-20 p-3 text-right font-bold text-md">이메일</td>
                                <td className="w-50 p-3 text-left">
                                    {info.email}
                                </td>
                            </tr>
                            <tr>
                                <td className="w-20 p-3 text-right font-bold text-md">탈퇴여부</td>
                                <td className="w-50 p-3 text-left">
                                    {info.is_deleted}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div className="flex justify-between items-center mt-6">
                    <button onClick={() => handleDelete(info.is_deleted)} className="w-20 border rounded-lg border-red-600 text-red-600 font-blod p-1 mr-2 hover:bg-gray-200">
                        {info.is_deleted == 'N' ?  '탈퇴' : '복원' }
                    </button>
                    <div className="flex gap-2">
                        {/* <button onClick={() => handleModify()} className="w-20 border rounded-lg border-red-600 text-red-600 font-blod p-1 mr-2 hover:bg-gray-200">
                            수정
                        </button> */}
                        <button onClick={onModalClose} className="w-20 border-gray-600 border rounded-lg font-blod p-1 mr-2 hover:bg-gray-400">
                            닫기
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function UsersList() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPage] = useState(1);
    const [list, setList] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [openId, setOpenId] = useState(null);
    const [chkId, setChkId] = useState([]);
    const [delMembers, setDelMembers] = useState(false);
    
    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();

    const selectRef = useRef(null);
    const inputRef = useRef(null);
    const searchTypeRef = useRef("");
    const searchWordRef = useRef("");

    const goback = () => {
        navigate('/admin');
    };

    const fetchUsers = async (options = {}) => {
        const { page = 1, type, searchType, searchWord } = options;
        const params = { page };

        if (type === "delY") {
            params.type = "delY";
        }

        if (searchType && searchWord) {
            params.searchType = searchType;
            params.searchWord = searchWord;
        }
        
        const res = await requestAPI("/users", {
            method: "GET",
            params
        }); // GET 메소드

        setList(res.rows);
        setTotalPage(res.totalPages);
        setPage(page);
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleModalClose = () => {
        fetchUsers();          // 닫을 때 리스트 갱신
        setIsModalOpen(false); // 모달 닫기
    };

    const handleDelMembers = () => {
        setDelMembers((prev) => {
            const newDel = !prev;

            // setDelMembers이 꺼질 때 검색조건 초기화
            if (!newDel) {
                searchTypeRef.current = "";
                searchWordRef.current = "";
                if (selectRef.current) selectRef.current.value = "all";
                if (inputRef.current) inputRef.current.value = "";
            }

            if (newDel) {
                fetchUsers({ type: "delY" });
            } else {
                fetchUsers(); // 전체 조회
            }

            return newDel;
        });
    };

    const handleSearch = () => {
        const st = selectRef.current.value;
        const sw = inputRef.current.value.trim();
        fetchUsers({ page: 1, searchType: st, searchWord: sw });
    };

    const handlePageChange = (nextPage) => {
        fetchUsers({
            page: nextPage,
            searchType: selectRef.current.value,
            searchWord: inputRef.current.value.trim()
        });
    };

    // checkbox
    const allchk = list.length > 0 && chkId.length === list.length;
    const handleAllChk = (checked) => {
        if (checked) {
            setChkId(list.map((row) => row.userkey));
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

    // 체크된 회원 삭제처리
    const handleChkDelete = async () => {
        try {
            if(chkId.length == 0) {
                alert("선택된 게시글이 없습니다.");
                return ;
            } else {
                if(confirm("삭제하시겠습니까 ?")) {
                    const diary = await requestAPI('/posts/user/chkdelete', {
                        method: "PUT",
                        data: {
                            user_id : user.user_id,
                            chkid : chkId
                        },
                    });
                    fetchUsers();
                    alert("완료되었습니다.");
                    setChkId([]);
                }
            }
        } catch (err) {
            console.error("오류:", err);
        }        
    };
    
    return (
        <div className="w-full">
            <div className="min-h-[70vh]">
                <div className="flex p-2 space-x-2 items-stretch justify-end">
                    <span onClick={() => handleDelMembers()} className="flex items-center justify-center p-1">
                        {delMembers ? <img src={img_chk_on} alt="chkon" className="w-5 h-5 mr-1" /> :
                        <img src={img_chk_off} alt="chkoff" className="w-5 h-5 mr-1" />}
                        탈퇴한 회원
                    </span>
                    
                    <select ref={selectRef}>
                        <option value="all">전체</option>
                        <option value="userid">아이디</option>
                        <option value="username">이름</option>
                        <option value="useremail">이메일</option>
                    </select>
                    <input type="text" ref={inputRef} className="border rounded-lg p-1" />
                    <button onClick={() => handleSearch()} className="w-15 border rounded-lg text-center font-blod p-1 hover:bg-gray-200">검색</button>
                </div>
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
                            <th className="p-2">
                                <input type="checkbox" checked={allchk} onChange={(e) => handleAllChk(e.target.checked)} />
                            </th>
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
                                    <input type="checkbox" checked={chkId.includes(item.userkey)} onChange={(e) => handleChk(item.userkey, e.target.checked)} />
                                </td>
                                <td className="p-2">{item.user_id}</td>
                                <td className="p-2">{item.user_name}</td>
                                <td className="p-2">{item.email}</td>
                                <td className="p-2">{formatDate(item.created_at)}</td>
                                <td className="p-2">{item.is_deleted}</td>
                                <td className="p-2">
                                    <button onClick={() => {setIsModalOpen(true); setOpenId(item.userkey);}}>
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