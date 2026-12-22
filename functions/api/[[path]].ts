// Cloudflare Pages Function: forwards every /api/* request to the API on Render.
// The browser then talks only to this website, so the login cookies are
// same-site and can use SameSite=Lax (Safari blocks cross-site cookies).

interface Env {
    // The API's address, set in the Pages settings, for example https://<name>.onrender.com
    API_ORIGIN?: string;
}

interface Context {
    request: Request;
    env: Env;
}

const errorAnswer = (status: number, message: string) =>
    Response.json({ error: { message } }, { status, headers: { "Cache-Control": "no-store" } });

export const onRequest = async ({ request, env }: Context): Promise<Response> => {
    if (!env.API_ORIGIN) {
        return errorAnswer(500, "The website is not set up to reach the server.");
    }

    // Same path and query on the API, for example /api/products?category=Coffee.
    const url = new URL(request.url);
    const target = new URL(url.pathname + url.search, env.API_ORIGIN);

    // Keep the visitor's headers (cookies, Origin, Content-Type), but not the Host
    // of this website. The API's rate limits need the visitor's IP, which Cloudflare
    // gives in CF-Connecting-IP; any X-Forwarded-For the visitor sent is replaced.
    const headers = new Headers(request.headers);
    headers.delete("Host");
    headers.delete("X-Forwarded-For");
    const visitorIp = request.headers.get("CF-Connecting-IP");
    if (visitorIp) {
        headers.set("X-Forwarded-For", visitorIp);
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
