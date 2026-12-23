// Cloudflare Pages Function: forwards every /api/* request to the API on Render.
// The browser then talks only to this website, so the login cookies are
// same-site and can use SameSite=Lax (Safari blocks cross-site cookies).

interface Env {
    // The API's address, set in the Pages settings, for example https://<name>.onrender.com
    API_ORIGIN?: string;
    // The same random value as PROXY_SECRET on the API. It proves to the API that
    // a request came through this function, so the API can trust X-Visitor-IP.
    PROXY_SECRET?: string;
}

interface Context {
    request: Request;
    env: Env;
}

const errorAnswer = (status: number, message: string) =>
    Response.json({ error: { message } }, { status, headers: { "Cache-Control": "no-store" } });

export const onRequest = async ({ request, env }: Context): Promise<Response> => {
    // Same path and query on the API, for example /api/products?category=Coffee.
    // A missing API_ORIGIN, or one with a typo (no https://), gives our own JSON
    // answer instead of Cloudflare's error page.
    const url = new URL(request.url);
    let target: URL;
    try {
        target = new URL(url.pathname + url.search, env.API_ORIGIN);
    } catch {
        return errorAnswer(500, "The website is not set up to reach the server.");
    }
    if (!env.PROXY_SECRET) {
        return errorAnswer(500, "The website is not set up to reach the server.");
    }

    // Keep the visitor's headers (cookies, Origin, Content-Type), but not the Host
    // of this website, and never the visitor's own copies of the headers below.
    const headers = new Headers(request.headers);
    for (const name of ["Host", "X-Forwarded-For", "X-Proxy-Secret", "X-Visitor-IP"]) {
        headers.delete(name);
    }
    // The API's rate limits count per visitor. Cloudflare gives the visitor's IP in
    // CF-Connecting-IP; the API uses X-Visitor-IP only when X-Proxy-Secret matches.
    headers.set("X-Proxy-Secret", env.PROXY_SECRET);
    const visitorIp = request.headers.get("CF-Connecting-IP");
    if (visitorIp) {
        headers.set("X-Visitor-IP", visitorIp);
    }

    const hasBody = request.method !== "GET" && request.method !== "HEAD";
    try {
        // The answer is passed back unchanged: status, body and headers, including Set-Cookie.
        return await fetch(target, {
            method: request.method,
            headers,
            body: hasBody ? await request.arrayBuffer() : undefined,
            redirect: "manual",
        });
    } catch {
        return errorAnswer(502, "Cannot reach the server. Please try again.");
    }
};
