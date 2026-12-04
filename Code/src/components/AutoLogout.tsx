import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AutoLogout() {
  const navigate = useNavigate();

  useEffect(() => {
    let timeout: number;

    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        logout();
      }, 60 * 1000); 
    };

    const logout = () => {
      localStorage.clear();
      navigate("/login");
    };

    if (localStorage.getItem("customer")) {
      window.addEventListener("mousemove", resetTimer);
      window.addEventListener("keydown", resetTimer);
      window.addEventListener("click", resetTimer);
      resetTimer(); 
    }

    return () => {
      clearTimeout(timeout);
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      window.removeEventListener("click", resetTimer);
    };
  }, [navigate]);

  return null;
}
