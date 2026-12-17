import type { Location } from "react-router-dom";

export const LOGIN_PATH = "/login";
export const REGISTER_PATH = "/register";
export const PROFILE_PATH = "/profile";

// The state for a link to the login or register page, so the user comes back to this page
// afterwards (see pathAfterLogin.ts). On those two pages there is nothing to come back to,
// so the link passes on the page the user came from before (Login.tsx and Register.tsx check it).
export const loginLinkState = ({ pathname, search, state }: Location) =>
    pathname === LOGIN_PATH || pathname === REGISTER_PATH ? state : { from: `${pathname}${search}` };
