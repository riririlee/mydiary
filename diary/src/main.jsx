import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import { AuthProvider } from "./hooks/AuthContext.jsx";
import { DateProvider } from "./hooks/DateContext.jsx";

createRoot(document.getElementById("root")).render(
  // <StrictMode>
    <AuthProvider>
      <DateProvider>
        <BrowserRouter>
          <ScrollToTop />
          <App />
        </BrowserRouter>
      </DateProvider>
    </AuthProvider>
  // </StrictMode>
);
