import { z } from "zod";
import type { AuthUser } from "../../api/authApi";

const ADMIN_PATH = "/admin";

// Pages that send the user to login or register pass { from: "/the/page" } in the link's state.
const FromStateSchema = z.object({ from: z.string() });

// Only a path on this site: "//other-site.com" would leave it.
const isPathOnThisSite = (path: string) => path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\");

// The admin goes to the admin page; everyone else back to where they came from, else `fallback`.
export const getPathAfterLogin = (user: AuthUser, state: unknown, fallback: string) => {
    if (user.role === "Admin") return ADMIN_PATH;
    const parsed = FromStateSchema.safeParse(state);
    return parsed.success && isPathOnThisSite(parsed.data.from) ? parsed.data.from : fallback;
};
