import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";
import { useDate } from "../../hooks/DateContext";

import img_view_cnt from "../../img/icon/view.png";
import img_heart_on from '../../img/icon/heart-on.png';
import img_lock from '../../img/icon/lock.png';
import img_chk_off from "../../img/icon/chk-off.png";

export default function Diarylist() {
    const navigate = useNavigate();
    const [diarys, setDiarys] = useState([]);
    const [mine, setMine] = useState(false);

    const { isAuth, user } = useAuth();
    const { formatDate, formatDateOnly } = useDate();
    
    // 목록 가져오기
    const fetchDiarys = async () => {
        const res = await requestAPI("/posts"); // GET 메소드
        setDiarys(res.rows);
    };
    
    useEffect(() => {
        fetchDiarys();
    }, []);

    const getView = (isLocked, id, userid) => {
        if(isLocked == "Y" && userid != user.user_id){
            alert("비공개 일기장입니다.");
            return ;
        } else {
            navigate("/diary/view/"+id);
        }
    };

    // 글자 처리
    const getSliceText = (text, length) => {
        return text.slice(0, length) + '...'; // 10자까지 자르기  + "..."
    };

    // const handleMine = async () => {
    //     const fetchMineDiarys = async () => {
    //         const res = await requestAPI("/posts", {
    //             method : "GET",
    //             body : {user_id : userid },
    //         }); // GET 메소드
    //         setDiarys(res.rows);
    //     };
        
    //     useEffect(() => {
    //         fetchMineDiarys();
    //     }, [userid]);
    // };
    
    return (
        <div>
            <div className="flex p-2 space-x-2 items-stretch">
                {isAuth ? <Link to="/diary/new" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">+ NEW</Link> : ""}
                {/* {isAuth ? (<button onClick={handleMine} className="h-full border rounded-lg font-bold p-2 hover:bg-gray-200">내 일기장</button>) : ""} */}
                <span className="flex p-1 text-center item-center">
                    <img src={img_chk_off} alt="chkoff" className="w-5 h-5 mr-1" />
                    내 글만 보기
                </span>
                <div className="flex-grow"></div>
                <select>
                    <option>전체</option>
                    <option>제목</option>
                    <option>내용</option>
                </select>
                <input type="text" className="border rounded-lg p-1" />
                <button className="w-15 border rounded-lg text-center font-blod p-1 hover:bg-gray-200">검색</button>               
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
                                    {item.user_id}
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
        </div>
    );
}