import { useLocation, useNavigate } from "react-router-dom";
import { LOGIN_PATH, loginLinkState } from "./loginLinkState";

// Goes to the login page, which sends the user back to this page afterwards.
export const useSendToLogin = () => {
    const navigate = useNavigate();
    const location = useLocation();
    return () => {
        navigate(LOGIN_PATH, { state: loginLinkState(location) });
    };
};
