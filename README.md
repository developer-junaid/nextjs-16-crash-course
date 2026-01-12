# 📚 Next.js 16 Reference Guide

> A comprehensive reference for Next.js 16 concepts with working examples. Use this as a boilerplate or quick lookup for common patterns.

**Stack:** Next.js 16.1.1 • React 19 • TypeScript • Tailwind CSS 4

🎬 **Learned from:** [Next.js 16 Crash Course on YouTube](https://youtu.be/I1V9YWqRIeI)

---

## 📑 Table of Contents

- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Core Concepts](#-core-concepts)
  - [Server vs Client Components](#server-vs-client-components)
  - [Route Groups & Layouts](#route-groups--layouts)
  - [Error Handling](#error-handling)
  - [Loading UI](#loading-ui)
- [Data Fetching](#-data-fetching)
  - [Client-Side (useEffect)](#client-side-useeffect)
  - [Server Components (Recommended)](#server-components-recommended)
- [API Routes](#-api-routes)
  - [Basic Route](#basic-route)
  - [CRUD Operations](#crud-operations)
  - [Dynamic Routes](#dynamic-routes)
- [Caching Strategies](#-caching-strategies)
  - [Cache Types](#cache-types)
  - [use cache Directive](#use-cache-directive)
  - [Cache Configuration](#cache-configuration)
- [Metadata & SEO](#-metadata--seo)
  - [Static Metadata](#1-static-metadata-config-based)
  - [Dynamic Metadata](#2-dynamic-metadata-content-based)
  - [File-Based Metadata](#3-file-based-metadata)
- [Performance Features](#-performance-features)
  - [Turbopack](#turbopack)
  - [React Compiler](#react-compiler)
- [Build Adapters](#-build-adapters-alpha)

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server (with Turbopack)
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

---

## 📁 Project Structure

```
app/
├── layout.tsx              # Root layout (required)
├── globals.css             # Global styles
├── loader.tsx              # Loading UI component
├── error.tsx               # Error boundary
├── global-error.tsx        # Global error boundary
│
├── (root)/                 # Route group with Navbar/Footer layout
│   ├── layout.tsx          # → Wraps: Navbar + {children} + Footer
│   ├── page.tsx            # → /
│   ├── about/page.tsx      # → /about (throws error for demo)
│   ├── books/page.tsx      # → /books (fetches from API)
│   └── client-fetcher/     # → /client-fetcher
│       └── page.tsx
│
├── (dashboard)/            # Route group with Sidebar layout
│   ├── layout.tsx          # → Wraps: Sidebar + {children}
│   └── dashboard/page.tsx  # → /dashboard
│
└── api/                    # API routes
    ├── route.ts            # → GET /api
    ├── db.ts               # Mock database
    └── books/
        ├── route.ts        # → GET, POST /api/books
        └── [id]/route.ts   # → PUT, DELETE /api/books/:id

components/
├── hello.tsx               # Client component example
├── clientDataFetcher.tsx   # Client-side data fetching
└── dataFetcher.tsx         # Server component data fetching
```

---

## 🧠 Core Concepts

### Server vs Client Components

| Aspect        | Server Components                 | Client Components            |
| ------------- | --------------------------------- | ---------------------------- |
| Rendering     | Server → sends HTML               | Browser                      |
| Directive     | Default (none needed)             | `'use client'` at top        |
| Use for       | Data fetching, secrets, DB access | Interactivity, forms, events |
| Best practice | Use by default                    | Use only when needed         |

**📍 Examples:**

- Server: [`app/(root)/page.tsx`](<app/(root)/page.tsx>) - logs on server
- Client: [`components/hello.tsx`](components/hello.tsx) - logs on browser

```tsx
// Server Component (default)
const ServerPage = () => {
  console.log("Runs on server"); // Check terminal
  return <div>Hello</div>;
};

// Client Component
("use client");
const ClientComponent = () => {
  console.log("Runs on browser"); // Check browser console
  return <button onClick={() => alert("Hi")}>Click</button>;
};
```

> 💡 **Rule:** Use Server Components until you need client interactivity and get an error.

---

### Route Groups & Layouts

Route groups `(folder)` organize routes **without affecting URL** and allow **different layouts**.

| File                                 | URL          | Layout          |
| ------------------------------------ | ------------ | --------------- |
| `app/(root)/page.tsx`                | `/`          | Navbar + Footer |
| `app/(root)/about/page.tsx`          | `/about`     | Navbar + Footer |
| `app/(dashboard)/dashboard/page.tsx` | `/dashboard` | Sidebar         |

**📍 Files:**

- Root group layout: [`app/(root)/layout.tsx`](<app/(root)/layout.tsx>)
- Dashboard group layout: [`app/(dashboard)/layout.tsx`](<app/(dashboard)/layout.tsx>)

> ⚠️ You **must** keep a root `layout.tsx` in `/app` directory.

---

### Error Handling

| File               | Scope                                | Location                                         |
| ------------------ | ------------------------------------ | ------------------------------------------------ |
| `error.tsx`        | Catches errors in that route segment | [`app/(root)/error.tsx`](<app/(root)/error.tsx>) |
| `global-error.tsx` | Catches root layout errors           | [`app/global-error.tsx`](app/global-error.tsx)   |

```tsx
"use client"; // Required!

const Error = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  return (
    <div>
      <h1>Something went wrong!</h1>
      <button onClick={reset}>Try again</button>
    </div>
  );
};
```

**📍 Test it:** Visit `/about` to see error boundary in action.

---

### Loading UI

Create `loading.tsx` for automatic loading states during navigation/data fetching.

**📍 Example:** [`app/loader.tsx`](app/loader.tsx)

```tsx
const Loading = () => <div>Loading...</div>;
export default Loading;
```

> Also supports: `unauthorized.tsx` and `forbidden.tsx` for auth states.

---

## 📡 Data Fetching

### Client-Side (useEffect)

Traditional React approach - renders loading state first, then fetches.

**📍 File:** [`components/clientDataFetcher.tsx`](components/clientDataFetcher.tsx)

```tsx
"use client";
import { useEffect, useState } from "react";

const ClientDataFetcher = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("https://api.example.com/data");
      setData(await res.json());
    };
    fetchData();
  }, []);

  return <div>{/* render data */}</div>;
};
```

---

### Server Components (Recommended)

Next.js recommended approach - fetches data on server, sends complete HTML.

**📍 File:** [`components/dataFetcher.tsx`](components/dataFetcher.tsx)

```tsx
const DataFetcher = async () => {
  const res = await fetch("https://api.example.com/data");
  if (!res.ok) throw new Error("Failed to fetch");
  const data = await res.json();

  return <div>{/* render data */}</div>;
};
```

**✅ Benefits:**
| Benefit | Description |
|---------|-------------|
| Better SEO | Content rendered on server |
| Reduced FCP | Faster First Contentful Paint |
| Fewer lines | No useState/useEffect boilerplate |
| Security | API keys stay on server |
| Deduplication | Same requests are automatically deduped |
| No waterfall | Requests can be parallelized |
| HMR Cache | Cached to reduce build-time API calls |

---

## 🔌 API Routes

### Basic Route

Create `route.ts` in any folder under `/app` to create an API endpoint.

**📍 File:** [`app/api/route.ts`](app/api/route.ts) → `GET /api`

```ts
export async function GET(request: Request) {
  return Response.json({ message: "Hello World!" });
}
```

---

### CRUD Operations

**📍 File:** [`app/api/books/route.ts`](app/api/books/route.ts)

```ts
// GET /api/books
export async function GET(request: Request) {
  return Response.json(books);
}

// POST /api/books
export async function POST(request: Request) {
  const book = await request.json();
  books.push(book);
  return Response.json(book);
}
```

---

### Dynamic Routes

Use `[param]` folder syntax for dynamic segments.

**📍 File:** [`app/api/books/[id]/route.ts`](app/api/books/[id]/route.ts)

```ts
// PUT /api/books/:id
export async function PUT(
  request: Request,
  context: { params: { id: string } }
) {
  const id = +context.params.id;
  const book = await request.json();
  // Update logic...
  return Response.json(book);
}

// DELETE /api/books/:id
export async function DELETE(
  request: Request,
  context: { params: { id: string } }
) {
  const id = +context.params.id;
  // Delete logic...
  return Response.json({ success: true });
}
```

**📍 Test endpoints:**

- `GET /api/books` - List all books
- `POST /api/books` - Create book
- `PUT /api/books/1` - Update book
- `DELETE /api/books/1` - Delete book

---

## 💾 Caching Strategies

### Cache Types

| Type              | What it does                                    |
| ----------------- | ----------------------------------------------- |
| **Browser Cache** | Saves static files locally                      |
| **Server Cache**  | Stores pre-rendered pages & API responses       |
| **Data Cache**    | Remembers fetched data to avoid repeat requests |

### Rendering Strategies (Auto-decided by Next.js)

| Strategy | Description                                                        |
| -------- | ------------------------------------------------------------------ |
| **SSG**  | Static Site Generation - HTML at build time                        |
| **ISR**  | Incremental Static Regeneration - updates static pages post-deploy |
| **PPR**  | Partial Pre-Rendering - mix of static + dynamic components         |

---

### `use cache` Directive

Mark components, routes, or functions to cache their output.

```tsx
"use cache";

async function CachedComponent() {
  const data = await fetchData(); // Cached!
  return <div>{data}</div>;
}
```

**Behavior:**

- Pre-renders at build time
- Stores in memory
- Auto-revalidates every **15 minutes** (default)

---

### Cache Configuration

**Enable in `next.config.ts`:**

```ts
const nextConfig = {
  cacheComponents: true, // Enable component caching
};
```

**Custom cache lifetime:**

```tsx
import { cacheLife, cacheTag } from "next/cache";

async function getData() {
  "use cache";
  cacheLife("twoweeks"); // How long to cache
  cacheTag("products"); // Tag for targeted revalidation

  return await fetchProducts();
}
```

**Define custom cache profiles in `next.config.ts`:**

```ts
const nextConfig = {
  cacheLife: {
    twoweeks: {
      stale: 60 * 5, // Serve stale for 5 min
      revalidate: 60 * 60 * 24 * 14, // Revalidate after 2 weeks
      expire: 60 * 60 * 24 * 365, // Expire after 1 year
    },
  },
};
```

**Manual revalidation:**

```ts
import { revalidateTag, revalidatePath } from "next/cache";

// Revalidate by tag
revalidateTag("products");

// Revalidate by path
revalidatePath("/products");
```

| Function           | Purpose                               |
| ------------------ | ------------------------------------- |
| `cacheLife()`      | Controls **when** to clear cache      |
| `cacheTag()`       | Controls **what** to clear (targeted) |
| `revalidateTag()`  | Manually refresh tagged cache         |
| `revalidatePath()` | Manually refresh path cache           |

---

## 🏷️ Metadata & SEO

### 1. Static Metadata (Config-based)

Export `metadata` object for pages with fixed SEO data.

```tsx
export const metadata = {
  title: "Home | My App",
  description: "Welcome to my application",
  openGraph: {
    title: "Home",
    images: ["/og-image.png"],
  },
};
```

---

### 2. Dynamic Metadata (Content-based)

Use `generateMetadata` for dynamic pages (e.g., blog posts).

```tsx
export async function generateMetadata({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);

  return {
    title: `${post.title} | My Blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.image],
    },
    twitter: {
      title: post.title,
      description: post.excerpt,
      images: [post.image],
    },
  };
}
```

---

### 3. File-Based Metadata

Place these files in `/app` for automatic SEO:

| File                  | Purpose                           |
| --------------------- | --------------------------------- |
| `robots.txt`          | Search engine crawling rules      |
| `sitemap.xml`         | Site structure for search engines |
| `favicon.ico`         | Browser tab icon                  |
| `icon.png`            | App icon                          |
| `apple-icon.png`      | iOS home screen icon              |
| `opengraph-image.png` | Social sharing preview            |
| `twitter-image.png`   | Twitter card image                |

**robots.txt:**

```
User-Agent: *
Allow: /
Disallow: /private/
Sitemap: https://example.com/sitemap.xml
```

**sitemap.xml:**

```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com</loc>
    <lastmod>2024-01-01</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1</priority>
  </url>
</urlset>
```

**📍 Reference images:** Check `/public/meta-*.png` for icon conventions.

---

## ⚡ Performance Features

### Turbopack

Rust-based bundler for faster development compilation.

```bash
# Enabled by default in Next.js 16
npm run dev
```

**📍 Config:** [`next.config.ts`](next.config.ts)

```ts
experimental: {
  turbopackFileSystemCacheForDev: true,  // Extra caching
}
```

---

### React Compiler

Automatically optimizes React code at build time (auto-memoization).

**Setup:**

```bash
npm install babel-plugin-react-compiler@latest
```

**📍 Config:** [`next.config.ts`](next.config.ts)

```ts
const nextConfig = {
  reactCompiler: true,
};
```

---

## 🔧 Build Adapters (Alpha)

Adapters let hosting providers customize the build pipeline.

**Benefits:**

- ✅ Zero-config deployments
- ✅ Environment-specific optimizations
- ✅ Freedom from vendor lock-in

**Capabilities:**

- Modify Next.js config at build time
- Optimize final build output
- Adjust runtime behavior

---

## 📖 Quick Reference

| Concept            | File Pattern  | Example                         |
| ------------------ | ------------- | ------------------------------- |
| Page               | `page.tsx`    | `app/about/page.tsx` → `/about` |
| Layout             | `layout.tsx`  | Wraps children routes           |
| Loading            | `loading.tsx` | Suspense fallback               |
| Error              | `error.tsx`   | Error boundary                  |
| Route Group        | `(folder)`    | `(dashboard)/` - no URL impact  |
| Dynamic Route      | `[param]`     | `[id]/page.tsx` → `/123`        |
| API Route          | `route.ts`    | `app/api/users/route.ts`        |
| Catch-all          | `[...slug]`   | `app/docs/[...slug]/page.tsx`   |
| Optional Catch-all | `[[...slug]]` | Matches with or without params  |

---

## 🔗 Useful Links

- 🎬 [Next.js 16 Crash Course (YouTube)](https://youtu.be/I1V9YWqRIeI?si=wh4lExGIRdxh9poy) - Source tutorial
- [Next.js 16 Docs](https://nextjs.org/docs)
- [React 19 Docs](https://react.dev)
- [Tailwind CSS 4](https://tailwindcss.com)

---

<div align="center">
  <sub>Built for learning and quick reference 🚀</sub>
</div>
