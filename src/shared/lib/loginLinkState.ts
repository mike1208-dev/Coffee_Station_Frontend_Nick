import type { Location } from "react-router-dom";

export const LOGIN_PATH = "/login";

// The state for a link to the login page, so the user comes back to this page
// after logging in (see Login.tsx). On the login page itself there is nowhere to come back to.
export const loginLinkState = ({ pathname, search }: Location) =>
    pathname === LOGIN_PATH ? undefined : { from: `${pathname}${search}` };
