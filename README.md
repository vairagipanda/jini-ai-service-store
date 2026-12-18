# JINI AI Service Store

An AI automation, SaaS subscription, and digital software storefront built with a dark obsidian aurora UI, offline-first cache memory, FIFO sync queue, and a Google Drive JSON + Google Sheets backend.

**Live Site:** https://jini-ai-service-store.netlify.app

---

## Purpose

JINI AI Service Store enables creators, teams, and businesses to discover, browse, and purchase AI agents, automation scripts, data analysis tools, and software subscriptions with:
- Instant zero-delay browsing powered by local cache memory
- Offline-resilient writes via a persistent FIFO sync queue that automatically flushes to Google Drive JSON storage when connectivity returns
- Direct WhatsApp checkout with multi-currency pricing (`INR`, `USD`, `EUR`, `GBP`)
- Admin panel for managing products, blogs, user subscriptions, and hero settings

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, React Router (`HashRouter`), Lucide React |
| **Styling** | Tailwind CSS, custom obsidian glassmorphism & aurora glow utilities |
| **Build Tool** | Vite 6 |
| **Offline Cache & Queue** | `localStorage` read-through cache + persistent FIFO mutation queue (`services/syncQueue.ts`) |
| **Backend & Database** | Google Apps Script Web App (`backend/Code.js`) + Google Drive JSON files (`JINI_AI_Store_DB/`) + Google Sheets |
| **Hosting** | Netlify |

---

## Key Features & Architecture

1. **Dark Obsidian Aurora UI/UX:**
   - Hero section with 4-step AI workflow diagram, live metrics, and tool integration preview
   - Curated capability cards, Trending Software, Category sections, Special Offers, and interactive Case Study dashboard preview
   - Responsive mobile & desktop navigation with glassmorphic cart drawer and offline/sync status indicator
2. **Offline-First Cache & FIFO Sync Queue (`services/syncQueue.ts`, `services/api.ts`):**
   - Reads return immediately from `localStorage` cache (`jini_cache_*`) and refresh in the background when online.
   - Writes (`addProduct`, `updateProduct`, `deleteProduct`, `register`, `assignProduct`, `updateUserPurchase`, `createOrder`, `saveImage`, `sendMessage`, `addBlog`, `deleteBlog`, `saveSettings`) update the local cache optimistically and enqueue into `jini_sync_queue_v1`.
   - Items are processed sequentially in FIFO order and **cleaned from the queue cache only after Google Drive confirms persistence**. If offline, items remain safely cached and auto-flush when the `online` event fires.
3. **Google Drive JSON Storage (`backend/Code.js`):**
   - Automatically creates a `JINI_AI_Store_DB` folder in Google Drive and stores `products.json`, `users.json`, `orders.json`, `blogs.json`, `messages.json`, `settings.json`, `images.json`, and uploaded images in `JINI_AI_Store_DB/images/`.
4. **Storefront & Admin:**
   - Multi-currency switcher (`INR`, `USD`, `EUR`, `GBP`)
   - Phone-based authentication (`AuthContext`)
   - Cart & WhatsApp checkout with automatic order logging
   - Admin dashboard (`/admin`) for CRUD on products, blogs, user subscriptions, and site settings

---

## Project Structure

```text
├── App.tsx                  # Root router, providers, and footer
├── constants.ts             # App name, logo URL, Google Script Web App URL
├── types.ts                 # TypeScript interfaces (Product, User, Order, Blog, etc.)
├── components/
│   ├── Navbar.tsx           # Glassmorphic nav, cart drawer, currency & sync status
│   └── ProductCard.tsx      # Dark glass product card
├── context/
│   ├── AuthContext.tsx      # User session state
│   ├── CartContext.tsx      # Shopping cart state
│   └── CurrencyContext.tsx  # Multi-currency formatting
├── pages/
│   ├── Home.tsx             # Landing page, workflow hero, catalog sections, case study
│   ├── Products.tsx         # Searchable & filterable full catalog
│   ├── ProductDetail.tsx    # Product details, YouTube install guide, related items
│   ├── Blogs.tsx            # Insights & case studies
│   ├── Contact.tsx          # Authenticated support contact form
│   ├── Login.tsx            # Phone login & registration
│   ├── Profile.tsx          # User subscriptions & purchase history
│   └── Admin.tsx            # Admin management console
├── services/
│   ├── api.ts               # Cache-first API client
│   ├── syncQueue.ts         # Persistent offline-first FIFO sync queue
│   └── defaultData.ts       # Seeded AI store products, blogs, and settings
└── backend/
    └── Code.js              # Standalone Google Apps Script + Google Drive JSON backend
```

---

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Credits

- **Designed & Developed by:** **ABikram Mondal** — [abikrammondal.com](https://abikrammondal.com) · GitHub: [@vairagipanda](https://github.com/vairagipanda)
- **Powered by:** **Turtbit** — [turtbit.com](https://turtbit.com)
