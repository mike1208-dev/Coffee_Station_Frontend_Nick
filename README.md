# ☕ Coffee Station — Frontend

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)

A coffee shop web app: customers can browse the menu, order drinks and food, and book a table.
This is the frontend client — the API it talks to lives in the [backend repo](https://github.com/mike1208-dev/Coffee_Station_Backend).

**🔗 Live site: [coffee-station-nick.pages.dev](https://coffee-station-nick.pages.dev/)**

---

## 🧱 Stack

| | |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| State | Zustand |
| Routing | React Router |
| Validation | Zod (validating API responses) |

## ✨ Main features

- 🧋 Browse the menu by category (Coffee, Tea, Breakfast, Desserts, Combos)
- 🛒 Add products to a cart and place an order
- 📅 Book a table for a date, time and guest count

## 🚀 How to run

```bash
npm ci
```

Create a `.env` file in the project root:

```
VITE_API_URL=http://localhost:3000
```

(point it at wherever the backend is running on your computer)

```bash
npm run dev
```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the local dev server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run ESLint |

## 🌐 Live site (Cloudflare Pages)

The live site sends its API requests to `/api` on its own address. The Pages Function in `functions/api/[[path]].ts` forwards them to the API on Render and passes the answers back unchanged, cookies included. So the browser talks to one site only, and the login cookies work in every browser (`SameSite=Lax`).

Settings in Cloudflare Pages (Settings → Variables and Secrets, Production):

| Variable | Value |
|---|---|
| `API_ORIGIN` | The Render API address, for example `https://<name>.onrender.com`. Used by the function. |
| `PROXY_SECRET` | A random secret, the same value as `PROXY_SECRET` on Render. Make one with `openssl rand -base64 48` and add it as a secret (encrypted). |
| `VITE_API_URL` | Leave it out (or empty), so the site calls its own `/api`. |

The function sends the visitor's IP in `X-Visitor-IP`, together with `X-Proxy-Secret`. The API trusts that IP only when the secret matches, so someone who calls the Render address directly cannot fake it. The API's rate limits then count each visitor on their own. The API side is backend issue [#63](https://github.com/mike1208-dev/Coffee_Station_Backend/issues/63).

## 🖼️ Product images

Product images live in `public/images`. To add a new product:

1. Put its image file in `public/images`.
2. In the backend repo, add the product to `prisma/seed.ts` with `imageUrl: "/images/your-file.avif"`.
3. The seed only fills an empty table. For your local database: `npx prisma migrate reset` (this deletes your local data), then `npx prisma db seed`.
