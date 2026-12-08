# ☕ Coffee Station — Frontend

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)

A coffee shop web app: customers can browse the menu, order drinks and food, and book a table.
This is the frontend client — the API it talks to lives in the [backend repo](https://github.com/mike1208-dev/Coffee_Station_Backend_Nick1).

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

(point it at wherever the backend is running)

```bash
npm run dev
```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the local dev server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run ESLint |

## 🖼️ Product images

Product images live in `public/images`. To add a new product, drop its image file there and reference its path from the product's `imageUrl`.
