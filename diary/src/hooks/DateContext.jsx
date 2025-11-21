// context/DateContext.jsx
import { createContext, useContext } from "react";

const DateContext = createContext();

export const DateProvider = ({ children }) => {

  const pad = (n) => (n < 10 ? "0" + n : n);

  // ISO → yyyy-MM-dd HH:mm:ss
  const formatDate = (isoString) => {
    if (!isoString) return "";

    const date = new Date(isoString);

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hour = pad(date.getHours());
    const minute = pad(date.getMinutes());
    const second = pad(date.getSeconds());

    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
  };

  // 현재 날짜+시간 (yyyy-MM-dd HH:mm:ss)
  const getCurrentDate = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hour = pad(date.getHours());
    const minute = pad(date.getMinutes());
    const second = pad(date.getSeconds());

    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
  };

  // ISO 또는 Date → yyyy-MM-dd (날짜만)
  const formatDateOnly = (input) => {
    if (!input) return "";

    const date = new Date(input);

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());

    return `${year}-${month}-${day}`;
  };

  // 현재 날짜만 yyyy-MM-dd
  const getCurrentDateOnly = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());

    return `${year}-${month}-${day}`;
  };

  return (
    <DateContext.Provider
      value={{
        formatDate,         // yyyy-MM-dd HH:mm:ss
        getCurrentDate,     // 현재 yyyy-MM-dd HH:mm:ss
        formatDateOnly,     // yyyy-MM-dd
        getCurrentDateOnly  // 현재 yyyy-MM-dd
      }}
    >
      {children}
    </DateContext.Provider>
  );
};

export const useDate = () => useContext(DateContext);
