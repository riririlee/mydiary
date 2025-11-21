import { requestAPI } from "../api/requestAPI";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/AuthContext";

export default function Login() {
    const navigate = useNavigate();
    const {login} = useAuth();

    const idRef = useRef(null);
    const pwdRef = useRef(null);

    const cancel = () => {
        navigate('/');
    };

    const handleLogin = async () => {
        const id = idRef.current.value;
        const pwd = pwdRef.current.value;

        // 입력여부 확인하기
        if(id == '' || id == null) {
            alert('아이디를 입력해주세요');
            idRef.current.focus();
            return;
        } else if(pwd == '' || pwd == null) {
            alert('비밀번호를 입력해주세요');
            pwdRef.current.focus();
            return;
        }

        // try {
            const user = await requestAPI("/auth/login", {
                method: "POST",
                data: { user_id : id
                    , password : pwd },
            });

        //     if (!user.ok) {
        //         alert("로그인 실패 : " + errorData);
        //         return;
        //     } else {
        //         alert("로그인 성공 !");
        //         login(user);
        //         navigate('/');
        //     }

        // } catch (err) {
        //     alert("catch err : " , err.status);
        // }     
        
        if(!user || user == null) {
            alert("로그인 하는 것에 오류가 생겼습니다.");
            return ;
        } else {
            login(user);
            navigate('/');
        }

        // if (user.ok) {
        //     const data = await res.json();  // 서버에서 반환된 유저 정보
        //     login(data);  // 로그인 함수 호출하여 유저 정보 상태에 저장
        //     history.push("/profile");  // 로그인 후 /profile 페이지로 이동
        // } else {
        //     const error = await res.json();
        //     console.error(error.message);  // 로그인 실패 시 에러 메시지 출력
        // }
    };

    return (
        <div className="space-y-4">
            <div className="border-b text-center font-bold text-xlg p-3">log in</div>
            <div className="flex flex-col align-center space-y-5 mr-25">
                <table className="table-fixed">
                    <thead></thead>
                    <tbody>
                        <tr>
                            <td className="w-20 p-3 text-right font-bold text-md">아이디</td>
                            <td className="w-50 p-3 text-left">
                                <input type="text" ref={idRef} name="userid" className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                        </tr>
                        <tr>
                            <td className="w-2 p-3 text-right font-bold text-md">비밀번호</td>
                            <td className="w-50 p-3 text-left">
                                <input type="password" ref={pwdRef} name="pwd" className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                        </tr>
                        <tr>
                            <td colSpan={3} className="text-right py-5">
                                <button onClick={cancel} className="w-20 border rounded-lg font-blod p-1 hover:bg-gray-200">취소</button>
                                <button onClick={handleLogin} className="w-20 border rounded-lg font-blod p-1 ml-2 hover:bg-gray-200">로그인</button>
                            </td>
                        </tr>
                    </tbody>
                </table>



                {/* <div className="space-x-16">
                    <span>아이디</span>
                    <span><input type="text" ref={idRef} name="userid" className="border" /></span>
                </div>
                <div className="space-x-10">
                    <span>비밀번호</span>
                    <span><input type="text" ref={pwdRef} name="pwd" className="border" /></span>
                </div>
                <div className="flex space-x-2 items-center">
                    <button onClick={cancel} className="border rounded-lg font-blod p-1 hover:bg-gray-200">취소</button>
                    <button onClick={handleLogin} className="border rounded-lg font-blod p-1 mr-2 hover:bg-gray-200">로그인</button>
                </div> */}
            </div>
        </div>        
    );
}