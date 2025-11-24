import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";

import Home from "./pages/Home";
import Join from "./pages/Join";
import Login from "./pages/Login";

import Notice from "./pages/board/Notice";
import QAList from "./pages/board/QAList";

import BoardNew from "./pages/board/BoardNew";
import BoardView from "./pages/board/BoardView";
import BoardEdit from "./pages/board/BoardEdit";

import Diarylist from "./pages/diary/Diarylist";
import New from "./pages/diary/New";
import View from "./pages/diary/View";
import Edit from "./pages/diary/Edit";

import MyHome from "./pages/mypage/MyHome";
import Mypage from "./pages/mypage/Mypage";
import MyDiaryList from "./pages/mypage/MyDiaryList";
import MyBoardList from "./pages/mypage/MyBoardList";
import MyLikeList from "./pages/mypage/MyLikeList";

import AdminHome from "./pages/admin/AdminHome";
import UsersList from "./pages/admin/UsersList";
import AllDiarys from "./pages/admin/AllDiarys";

import CalList from "./pages/CalList";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout/>}>
        <Route index element={<Home/>} />
        <Route path="join" element={<Join />} />
        <Route path="login" element={<Login />} />

        <Route path="myhome" element={<MyHome />} />
        <Route path="mypage" element={<Mypage />} />
        <Route path="mypage/mydiarylist" element={<MyDiaryList />} />
        <Route path="mypage/myboardlist" element={<MyBoardList />} />
        <Route path="mypage/mylikelist" element={<MyLikeList />} />

        <Route path="notice" element={<Notice />} />
        <Route path="qa" element={<QAList />} />

        <Route path="board/new/:type" element={<BoardNew />} />
        <Route path="board/view/:type/:id" element={<BoardView />} />
        <Route path="board/edit/:type/:id" element={<BoardEdit />} />

        <Route path="diarylist" element={<Diarylist />} />

        <Route path="diary/new" element={<New />} />
        <Route path="diary/view/:id" element={<View />} />
        <Route path="diary/edit/:id" element={<Edit />} />

        <Route path="calendar" element={<CalList />} />

        <Route path="admin" element={<AdminHome />} />
        <Route path="admin/userslist" element={<UsersList />} />
        <Route path="admin/diarylist" element={<AllDiarys />} />
      </Route>
    </Routes>
  );
}