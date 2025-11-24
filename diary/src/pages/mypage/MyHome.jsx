import { Link } from "react-router-dom";

export default function MyHome() {
    return (
        <div>
            <div className="border-b text-center font-bold text-xlg p-3">My Page</div>
            <div className="flex justify-center mt-4">            
                <div className="flex flex-col w-50 space-y-4">                
                    <Link to="/mypage" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">내 정보 수정</Link>
                    <Link to="/mypage/mydiarylist" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">내 다이어리</Link>
                    <Link to="/mypage/myboardlist" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">내 게시판 글</Link>
                    <Link to="/mypage/mylikelist" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">좋아요 목록</Link>
                </div>
            </div>
        </div>
    );
}