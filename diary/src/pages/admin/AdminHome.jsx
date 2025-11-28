import { Link } from "react-router-dom";

export default function AdminHome() {
    return (
        <>
        <div className="border-b text-center font-bold text-xlg p-3">admin menu</div>
            <div className="flex justify-center mt-4">            
                <div className="flex flex-col w-50 space-y-4">                
                    <Link to="/notice?ad=Y" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">공지사항</Link>
                    <Link to="/admin/userslist" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">회원관리</Link>
                    <Link to="/admin/diarylist" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">다이어리관리</Link>
                    <Link to="/qa?ad=Y" className="border rounded-lg p-1 text-center font-bold hover:bg-gray-200">Q&A관리</Link>
                </div>
            </div>
        </>
    );
}