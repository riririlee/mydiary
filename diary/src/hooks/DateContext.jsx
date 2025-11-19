import { createContext, useContext } from "react";

const DateContext = createContext();

export const DateProvider = ({ children }) => {

  const formatDate = (isoString) => {
    if (!isoString) return "";

    const date = new Date(isoString);

    const pad = (n) => (n < 10 ? "0" + n : n);

    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hour = pad(date.getHours());
    const minute = pad(date.getMinutes());
    const second = pad(date.getSeconds());

    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
  };

  return (
    <DateContext.Provider value={{ formatDate }}>
      {children}
    </DateContext.Provider>
  );
};

export const useDate = () => useContext(DateContext);