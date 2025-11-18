import { requestAPI } from "../../api/requestAPI";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";

export default function Diarylist() {
    const { isAuth, user } = useAuth();
    const [diarys, setDiarys] = useState([]);
    
    // 목록 가져오기
    const fetchDiarys = async () => {
        const res = await requestAPI("/posts"); // GET 메소드
        setDiarys(res.rows);
    };
    
    useEffect(() => {
        fetchDiarys();
    }, []);

    // 글자 처리
    const getTruncatedText = (text, length) => {
        if(text == null || text == 'undefined'){
            return '';
        }
        return text.slice(0, length); // 10자까지 자르기
    };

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
            <div className="flex p-2 space-x-2 items-stretch ">
                {isAuth ? <Link to="/diary/new" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">+ NEW</Link> : ""}
                {/* {isAuth ? (<button onClick={handleMine} className="h-full border rounded-lg font-bold p-2 hover:bg-gray-200">내 일기장</button>) : ""} */}
                <div className="flex-grow"></div>               
                <input type="text" className="border rounded-lg p-1" />
                <button className="w-15 border rounded-lg text-center font-blod p-1 hover:bg-gray-200">검색</button>               
            </div>
            <div className="gird grid-cols-3 gap-3" style={{display:"grid"}}>
                {diarys.map(item => (
                    <div key={item.diary_id} className="flex border border-gray-600 rounded-2xl justify-between m-2 p-4 hover:bg-gray-200">
                        <Link to={`/diary/view/${item.diary_id}`}>
                            <div className="flex-grow">
                                {/* <div className="font-semibold flex-1 text-xl hover:underline truncate overflow-hidden whitespace-nowrap">
                                    {item.title}
                                </div> */}
                                
                                <div className="font-semibold flex-1 text-xl hover:underline">
                                    {item.title.length > 10 ? getSliceText(item.title, 10) : item.title}
                                </div>
                            </div>
                            <div className="text-[12pt] text-gray-500 space-x-5">
                                <span>{item.user_id}</span>
                                <span>조회수 : {item.view_count}</span>
                            </div>
                            <div className="text-[12pt] text-gray-500">
                                <span>{getTruncatedText(item.created_at, 10)}</span>
                            </div>
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}