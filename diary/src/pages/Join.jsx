import { requestAPI } from "../api/requestAPI";
import { useNavigate } from "react-router-dom";
import { useState, useRef } from "react";

export default function Join() {
    const navigate = useNavigate();

    const [isID, setIsId] = useState(false);

    const idRef = useRef(null);
    const pwdRef = useRef(null);
    const pwd2Ref = useRef(null);
    const nameRef = useRef(null);
    const emailRef = useRef(null);
    const email2Ref = useRef(null);

    const cancel = () => {
        navigate('/');
    };

    // 회원가입 처리
    const handleJoin = async () => {
        const id = idRef.current.value;
        const pwd = pwdRef.current.value;
        const pwd2 = pwd2Ref.current.value;
        const name = nameRef.current.value;
        const email = emailRef.current.value;
        const email2 = email2Ref.current.value;

        // 입력여부 확인하기
        if(id == '' || id == null) {
            alert('아이디를 입력해주세요');
            idRef.current.focus();
            return;
        } else if(pwd == '' || pwd == null) {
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

        try {
            const res = await requestAPI("/auth/register", {
                method: "POST",
                data: {
                    user_id: id,
                    password: pwd,
                    user_name: name,
                    email: emailText
                }
           });
            
            // if (res.status != 201) {
            //     // 서버에서 상태 코드 확인
            //     if (res.status === 409) {
            //         alert("이미 존재하는 아이디입니다.");
            //         setIsId(true);
            //         idRef.current.focus();
            //     } else {
            //         alert(data.message || "알 수 없는 오류가 발생했습니다.");
            //     }
            //     return;
            // }

            // 성공
            setIsId(false);
            alert("회원가입이 완료되었습니다.");
            navigate("/login");

        } catch (err) {
            console.error(err);
            if (err.message === 'ID already exists') {
                setIsId(true);
                idRef.current.focus();
                alert("이미 존재하는 아이디입니다.");
            } else {
                alert("알 수 없는 오류가 발생했습니다.");
            }
        }
    };

    return (
        <div className="space-y-4">
            <div className="border-b text-center font-bold text-xlg p-3">sign up</div>
            <div className="flex flex-col align-center space-y-5 mr-15">
                <table className="table-fixed">
                    <tbody>
                        <tr>
                            <td className="w-20 p-3 text-right font-bold text-md">아이디</td>
                            <td className="w-50 p-3 text-left">
                                <input type="text" ref={idRef} name="userid" className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                            <td className="w-30">
                                {isID ? (<span>이미 존재하는 아이디입니다.</span>) : ""}          
                            </td>
                        </tr>
                        <tr>
                            <td className="w-2 p-3 text-right font-bold text-md">비밀번호</td>
                            <td colSpan={2} className="w-50 p-3 text-left">
                                <input type="password" ref={pwdRef} name="pwd" className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                        </tr>
                        <tr>
                            <td className="w-20 p-3 text-right font-bold text-md">비밀번호 확인</td>
                            <td colSpan={2} className="w-50 p-3 text-left">
                                <input type="password" ref={pwd2Ref} name="pwd2" className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                        </tr>
                        <tr>
                            <td className="w-20 p-3 text-right font-bold text-md">이름</td>
                            <td colSpan={2} className="w-50 p-3 text-left">
                                <input type="text" ref={nameRef} name="username" className="w-full border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2" />
                            </td>
                        </tr>
                        <tr>
                            <td className="w-20 p-3 text-right font-bold text-md">이메일</td>
                            <td colSpan={2} className="w-50 p-3 text-left">
                                <span>
                                    <input type="text" ref={emailRef} name="email" className="w-50 border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2 mr-1" />
                                    @
                                    <input type="text" ref={email2Ref} name="email2" className="w-50 border border-neutral-300 rounded-lg focus:border-neutral-900 focus:outline-none px-3 py-2 ml-1" />
                                </span>
                            </td>
                        </tr>
                        <tr>
                            <td colSpan={3} className="text-right py-5">
                                <button onClick={cancel} className="w-20 border rounded-lg font-blod p-1 hover:bg-gray-200">취소</button>
                                <button onClick={handleJoin} className="w-20 border rounded-lg font-blod p-1 ml-2 hover:bg-gray-200">회원가입</button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}