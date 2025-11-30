import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";
import PageNav from "../../hooks/PageNav";

import img_view_cnt from "../../img/icon/view.png";
import img_heart_on from '../../img/icon/heart-on.png';
import img_lock from '../../img/icon/lock.png';
import img_chk_on from "../../img/icon/chk-on.png";
import img_chk_off from "../../img/icon/chk-off.png";

export default function Diarylist() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPage] = useState(1);
    const [diarys, setDiarys] = useState([]);
    const [mine, setMine] = useState(false);

    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();

    const selectRef = useRef(null);
    const inputRef = useRef(null);
    const searchTypeRef = useRef("");
    const searchWordRef = useRef("");

    // 목록 가져오기
    const fetchDiarys = async (options = {}) => {
        const { page = 1, type, userinfo, searchType, searchWord } = options;
        const params = { page };

        if (type === "mine" && userinfo) {
            params.type = "mine";
            params.userinfo = userinfo;
        }

        if (searchType && searchWord) {
            params.searchType = searchType;
            params.searchWord = searchWord;
        }

        const res = await requestAPI("/posts", {
            method: "GET",
            params
        });

        setDiarys(res.rows);
        setTotalPage(res.totalPages);
        setPage(page);
    };
    
    useEffect(() => {
        fetchDiarys();
    }, []);

    const getView = (isLocked, id, userid) => {
        if(isLocked == "Y" && userid != user.user_id){
            if(user.user_type != 'A'){
                alert("비공개 일기장입니다.");
                return ;
            } else {
                navigate("/diary/view/"+id);
            }
        } else {
            navigate("/diary/view/"+id);
        }
    };

    // 글자 처리
    const getSliceText = (text, length) => {
        return text.slice(0, length) + '...'; // 10자까지 자르기  + "..."
    };

    const handleMine = () => {
        setMine((prev) => {
            const newMine = !prev;

            // mine이 꺼질 때 검색조건 초기화
            if (!newMine) {
                searchTypeRef.current = "";
                searchWordRef.current = "";
                if (selectRef.current) selectRef.current.value = "all";
                if (inputRef.current) inputRef.current.value = "";
            }

            if (newMine) {
                fetchDiarys({ page: 1, type: "mine", userinfo: user.user_id });
            } else {
                fetchDiarys(); // 전체 조회
            }

            return newMine;
        });
    };

    const handleSearch = () => {
        const st = selectRef.current.value;
        const sw = inputRef.current.value.trim();

        if (!sw) {
            alert("검색어를 입력해주세요.");
            return;
        }

        // mine 상태 + 기존 검색값 존재 → 두 번째 검색
        if (mine && searchWordRef.current) {
            console.log("두 번째 검색 → mine OFF + 검색 초기화");

            setMine(false);
            searchTypeRef.current = "";
            searchWordRef.current = "";
            if (selectRef.current) selectRef.current.value = "all";
            if (inputRef.current) inputRef.current.value = "";

            fetchDiarys({page: 1}); // 전체 조회
            return;
        }

        // 새로운 검색값 저장
        searchTypeRef.current = st;
        searchWordRef.current = sw;

        if (mine) {
            fetchDiarys({ page: 1, type: "mine", userinfo: user.user_id, searchType: st, searchWord: sw });
        } else {
            fetchDiarys({ page: 1, searchType: st, searchWord: sw });
        }
    };

    const handlePageChange = (nextPage) => {
        fetchDiarys({
            page: nextPage,
            searchType: selectRef.current.value,
            searchWord: inputRef.current.value.trim()
        });
    };
    
    return (
        <div>
            <div className="flex p-2 space-x-2 items-stretch">
                {isAuth ?
                <>
                    <Link to="/diary/new" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">+ NEW</Link>
                    <div>
                        <span onClick={() => handleMine()} className="flex items-center justify-center p-1">
                            {mine ? <img src={img_chk_on} alt="chkon" className="w-5 h-5 mr-1" /> :
                            <img src={img_chk_off} alt="chkoff" className="w-5 h-5 mr-1" />}
                            내 글만 보기
                        </span>
                    </div>
                </> : ""}
                <div className="flex-grow"></div>
                <select ref={selectRef}>
                    <option value="all">전체</option>
                    <option value="title">제목</option>
                    <option value="content">내용</option>
                </select>
                <input type="text" ref={inputRef} className="border rounded-lg p-1" />
                <button onClick={() => handleSearch()} className="w-15 border rounded-lg text-center font-blod p-1 hover:bg-gray-200">검색</button>
            </div>
            <div className="gird grid-cols-3 gap-3" style={{display:"grid"}}>
                {diarys.map(item => (
                    <div key={item.diary_id} className="flex border border-gray-600 rounded-2xl justify-between m-2 p-4 hover:bg-gray-200">
                        <div onClick={() => getView(item.is_locked, item.diary_id, item.user_id)}>
                            <div className="flex-grow">
                                {/* <div className="font-semibold flex-1 text-xl hover:underline truncate overflow-hidden whitespace-nowrap">
                                    {item.title}
                                </div> */}
                                <div className="flex items-center font-semibold flex-1 text-xl hover:underline">
                                    {item.is_locked == "Y" ? <img src={img_lock} alt="lock" className="w-5 h-5 mr-2" /> : ""}
                                    {item.title.length > 10 ? getSliceText(item.title, 15) : item.title}
                                </div>
                            </div>
                            <div className="text-[12pt] text-gray-500 space-x-5">
                                <span className="flex items-center">
                                    {item.user_name}({item.user_id})
                                    <img src={img_view_cnt} alt="view" className="w-5 h-5 m-2" /> {item.view_count}
                                    <img src={img_heart_on} alt="like" className="w-4 h-4 m-2" />{item.like_count}
                                </span>
                            </div>
                            <div className="text-[12pt] text-gray-500">
                                <span>{formatDateOnly(item.created_at)}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="m-2 flex justify-center items-center">
                <PageNav page={page} totalPages={totalPages} onChange={handlePageChange} />
            </div>
        </div>
    );
}