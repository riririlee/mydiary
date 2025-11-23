import { createContext, useContext, useState, useEffect } from "react";
import { requestAPI } from "../api/requestAPI";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [isAuth, setIsAuth] = useState(false);
    const [user, setUser] = useState({user_id : "", user_type : "", email : "", user_name : ""});

    // 유저 정보를 가져오는 함수
    const fetchUser = async () => {
        try {
            const res = await requestAPI("/auth/me");
            const data = await res.json();
            if (data) {
                setUser(data);  // 유저 정보 저장
                setIsAuth(true);  // 인증된 상태로 변경
            } else {
                setIsAuth(false);  // 인증되지 않으면 상태 false
            }
        } catch (err) {
            setIsAuth(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, []);

    const login = (userInfo) => {
        setUser(userInfo);
        setIsAuth(true);
        // localStorage 저장
        localStorage.setItem("localUser", JSON.stringify(userInfo));
    };

    const logout = (userInfo) => {
        setUser(null);
        setIsAuth(false);
    };

    return (
        <AuthContext.Provider value={{ isAuth, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}