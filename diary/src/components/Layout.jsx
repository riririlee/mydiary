import { requestAPI } from "../api/requestAPI";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import { useAuth } from "../hooks/AuthContext";

import img_menuopen from '../img/icon/img_menuopen.png';
import img_menuclose from '../img/icon/img_menuclose.png';

export default function Layout() {
    const { isAuth, user, logout } = useAuth();
    const navigate = useNavigate();

    const [menu, setMenu] = useState(false);

    // localStorage 로그인된 user 정보 가져오기
    // const storedUser = JSON.parse(localStorage.getItem("localUser"));
    // console.log(storedUser.user_name);

    // 로그아웃 처리
    const handleLogout = async () => {
        const userout = await requestAPI("/auth/logout", {
            method: "POST",
            credentials: "include",
        });

        if(userout.ok) {
            alert("로그아웃되었습니다.");
            logout(user.user_id);
            navigate('/');
        }
    };

    const handleMenu = () => {
        setMenu(!menu);
    };

    const handleChangeView = (url) => {
        setMenu(false);
        navigate(url);
    };
        
    return (
        <div className="min-h-screen bg-gray-100 text-gray-900">
            <header className="border-b bg-white sticky top-0 z-10">
                <div className="max-w-3/4 w-full mx-auto px-4 py-3">
                    <nav className="flex space-x-4 px-2 items-center">
                        <button onClick={handleMenu}>
                            {!menu ? (
                                <img src={img_menuopen} alt="menu" className="h-[24px]" />
                            ) : (
                                <img src={img_menuclose} alt="menu" className="h-[24px]" />
                            )}
                        </button>
                        <div onClick={() => handleChangeView('/')} className="text-xl font-bold text-center">MyDiary</div>
                        <div className="flex-grow"></div>                        
                        {!isAuth ? (
                            <>
                                <Link to="/login" className="w-20 border rounded-lg p-1 text-center font-bold hover:bg-gray-100">login</Link>
                                <Link to="/join" className="w-20 border rounded-lg p-1 text-center font-bold hover:bg-gray-100">sign up</Link>
                            </>
                        ) : (
                            <>
                                <span className="p-1 font-bold mr-2">{user.user_name}</span>
                                <span className="p-1 mr-2">님 환영합니다 ! </span>
                                <button onClick={handleLogout} className="w-20 border rounded-lg p-1 text-center font-bold hover:bg-gray-100">logout</button>
                            </>
                        )}
                    </nav>
                </div>
                {!menu ? "" : (
                    <>
                        <div className="max-w-3/4 w-full mx-auto px-6 mt-2 mb-2 flex space-x-4 items-center">
                            <div onClick={() => handleChangeView('/')} className="w-20 h-full rounded-lg text-center text-sm font-bold p-2 hover:bg-gray-200">home</div>
                            <div onClick={() => handleChangeView('/notice')} className="w-20 h-full rounded-lg text-center text-sm font-bold p-2 hover:bg-gray-200">notice</div>
                            {/* <Link to="/notice" className="w-20 h-full rounded-lg text-center text-sm font-bold p-2 hover:bg-gray-200">notice</Link> */}
                            <div onClick={() => handleChangeView('/diarylist')} className="w-20 h-full rounded-lg text-center text-sm font-bold p-2 hover:bg-gray-200">diary</div>
                            <div onClick={() => handleChangeView('/qa')} className="w-20 h-full text-center rounded-lg text-center text-sm font-bold p-2 hover:bg-gray-200">Q&A</div>
                            <div className="flex-grow"></div>
                            {!isAuth ? "" : (
                                <div onClick={() => handleChangeView('/myhome')} className="w-20 h-full text-center rounded-lg text-center text-sm font-bold p-2 hover:bg-gray-200">my page</div>
                            )}                            
                            {/* <Link to="/calendar" className="w-20 h-full border rounded-lg text-center text-sm font-bold p-2 hover:bg-gray-200">Calendar</Link> */}
                            {isAuth && user.user_id == 'admin' ? (
                                <>
                                    <div onClick={() => handleChangeView('/admin')} className="w-20 h-full rounded-lg text-center text-sm font-bold p-2 hover:bg-gray-200">ADMIN</div>
                                </>
                            ) : ""}
                        </div>
                    </>
                )}
            </header>
            <main>
                <div className="min-h-screen max-w-3/4 w-full mx-auto px-4 py-3">
                    <Outlet />
                </div>
            </main>
            <footer className="bg-black text-white">
                <div className="max-w-3xl w-full px-4 mx-auto">
                    &copy; copyright 2025
                </div>
            </footer>
        </div>
    );
}