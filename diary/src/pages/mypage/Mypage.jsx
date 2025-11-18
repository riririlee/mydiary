import { requestAPI } from "../../api/requestAPI";
import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";

export default function Mypage() {
    const { user, login, logout } = useAuth();
    const param = useParams();
    const navigate = useNavigate();

    const idRef = useRef(user.user_id);
    const pwdRef = useRef(null);
    const pwd2Ref = useRef(null);
    const nameRef = useRef(null);
    const emailRef = useRef(null);
    const email2Ref = useRef(null);

    const cancel = () => {
        navigate(-1);
    };

    // 회원 정보 가져오기
    const [info, setInfo] = useState([]);
        
    const fetchInfo = async () => {
        const res = await requestAPI(`/auth/mypage/${user.user_id}`);
        setInfo(res);
    };
        
    useEffect(() => {
        fetchInfo();
    }, []);

    // 회원 정보 수정 처리
    const handleEditInfo = async () => {
        const id = idRef.current.value;
        const pwd = pwdRef.current.value;
        const pwd2 = pwd2Ref.current.value;
        const name = nameRef.current.value;
        const email = emailRef.current.value;
        const email2 = email2Ref.current.value;

        // 입력여부 확인하기
        if(pwd == '' || pwd == null) {
            alert('비밀번호를 입력해주세요');
            pwdRef.current.focus();
            return;
        } else if(pwd2 == '' || pwd2 == null) {
            alert('비밀번호 확인을 입력해주세요');
            pwd2Ref.current.focus();
            return;
        } else if(name == '' || name == null) {
            alert('이름을 입력해주세요');
            nameRef.current.focus();
            return;
        } else if(email == '' || email == null || email2 == '' || email2 == null) {
            alert('이메일을 입력해주세요');
            emailRef.current.focus();
            return;
        }

        // 비밀번호 일치여부 확인
        if(pwd !== pwd2){
            alert('비밀번호가 일치하지 않습니다.');
            pwdRef.current.focus();
            return;
        }

        // 이메일 합치기
        const emailText = email+'@'+email2;

        const user = await requestAPI("/auth/editinfo", {
            method: "POST",
            data: { user_id : id
                , password : pwd
                , user_name : name
                , email : emailText },
        });
        
        if(!user || user == null) {
            alert("회원 정보 수정 하는 것에 오류가 발생했습니다.");
            return ;
        } else {
            alert("회원 정보 수정이 완료되었습니다.");
            login(user);
        }
    };

    // 회원 탈퇴 처리
    const handleDelete = async () => {
        const id = idRef.current.value;

        const user = await requestAPI("/auth/deleteinfo", {
            method: "POST",
            data: { user_id : id },
        });

        if(!user || user == null) {
            alert("오류가 발생했습니다.");
            return ;
        } else {
            alert("회원 탈퇴가 완료되었습니다.");

            const userout = await requestAPI("/auth/logout", {
                method: "POST",
                credentials: "include",
            });

            if(userout.ok) {
                logout(id);
                console.log("deleted info : ", id);
                navigate('/');
            }            
        }
    };

    return (
        <div className="space-y-4">
            <div className="border-b text-center font-bold text-xlg p-3">my page</div>
            <div className="flex flex-col align-center space-y-5 mr-30">
                <table className="table-fixed">
                    <tbody>
                        <tr>
                            <th className="w-20 p-3 text-right text-md">아이디</th>
                            <td className="w-50 p-3 text-left">
                                <input type="text" ref={idRef} name="userid" defaultValue={info.user_id} readOnly={true} className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                            <td className="w-30"></td>
                        </tr>
                        <tr>
                            <td className="w-20 p-3 text-right font-bold text-md">비밀번호</td>
                            <td colSpan={2} className="w-50 p-3 text-left">
                                <input type="text" ref={pwdRef} name="pwd" defaultValue={info.password} className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                        </tr>
                        <tr>
                            <td className="w-20 p-3 text-right font-bold text-md">비밀번호 확인</td>
                            <td colSpan={2} className="w-50 p-3 text-left">
                                <input type="text" ref={pwd2Ref} name="pwd2" defaultValue={info.password} className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                        </tr>
                        <tr>
                            <td className="w-20 p-3 text-right font-bold text-md">이름</td>
                            <td colSpan={2} className="w-50 p-3 text-left">
                                <input type="text" ref={nameRef} name="username" defaultValue={info.user_name} className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                        </tr>
                        <tr>
                            <td className="w-20 p-3 text-right font-bold text-md">이메일</td>
                            <td colSpan={2} className="w-50 p-3 text-left">
                                <span>
                                    <input type="text" ref={emailRef} name="email" defaultValue={info.email1} className="w-50 border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2 mr-1" />
                                    @
                                    <input type="text" ref={email2Ref} name="email2" defaultValue={info.email2} className="w-50 border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2 ml-1" />
                                </span>
                            </td>
                        </tr>
                        <tr>
                            <td className="text-left pl-15 py-5">
                                <button onClick={handleDelete} className="w-20 border rounded-lg font-blod p-1 mr-2 hover:bg-gray-200">탈퇴</button>
                            </td>
                            <td colSpan={2} className="text-right py-5 space-x-2">
                                <button onClick={cancel} className="w-20 border rounded-lg font-blod p-1 hover:bg-gray-200">취소</button>
                                <button onClick={handleEditInfo} className="w-20 border rounded-lg font-blod p-1 mr-2 hover:bg-gray-200">저장</button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}