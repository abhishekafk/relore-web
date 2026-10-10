# Relore Web Application — Production Deployment Guide

This guide details how to build, verify, deploy, and configure the Relore web frontend application (`relore-web`) to production static hosting while connecting to the existing production Railway backend (`content-pipeline`).

---

## 1. System Architecture Overview

```mermaid
graph TD
    User([End User Browser / PWA])
    CF[Cloudflare Pages / Edge CDN]
    Supa[(Supabase Auth)]
    Railway[Railway Production Backend]
    Neon[(Neon PostgreSQL + pgvector)]
    IG[Meta Instagram Webhooks & Graph API]

    User -->|Static Assets / PWA Shell| CF
    User -->|Google OAuth / JWT Session| Supa
    User -->|REST API with Bearer JWT| Railway
    Railway -->|Vault & Knowledge Queries| Neon
    IG -->|DM & Share Webhooks| Railway
```

- **Frontend**: Vite 6 + React 19 + TypeScript + Tailwind CSS v4 + Framer Motion.
- **PWA**: `vite-plugin-pwa` (Workbox) with app manifest and service worker precaching.
- **Auth**: Supabase Auth (Google OAuth + Passwordless/Email). Token persisted in browser localStorage.
- **Backend API**: Node.js Express + pgvector on Railway at `https://content-pipeline-production-c701.up.railway.app`.

---

## 2. Environment Variables Configuration

The frontend is a static single-page application compiled into HTML/JS/CSS. **No private keys, service-role keys, or database credentials must ever be provided to the frontend build.**

Create or configure these variables in your deployment hosting dashboard:

| Variable | Description | Example Production Value | Required |
|---|---|---|---|
| `VITE_API_URL` | Base URL of the live Railway backend | `https://content-pipeline-production-c701.up.railway.app` | **Yes** |
| `VITE_SUPABASE_URL` | Supabase project URL | `https://[your-project-id].supabase.co` | **Yes** |
| `VITE_SUPABASE_ANON_KEY` | Supabase **public anonymous** API key | `eyJhbGciOi...` *(anon key only!)* | **Yes** |
| `VITE_USE_MOCKS` | Flag to enable/disable mock handlers | `false` | **Yes** |

> [!WARNING]
> **Zero Secrets Policy**: Never supply `SUPABASE_SERVICE_ROLE_KEY` or database connection strings to Vite or static hosting environments. The frontend only needs the public anonymous key.

---

## 3. Recommended Hosting: Cloudflare Pages

Cloudflare Pages provides global CDN caching, automatic branch previews, native support for `_headers` (security policies) and `_redirects` (SPA fallback), and edge SSL.

### 3.1 Step-by-Step Setup
1. **Log in to Cloudflare**: Navigate to [Cloudflare Dashboard](https://dash.cloudflare.com/) -> **Compute (Workers) & Pages** -> **Pages** -> **Connect to Git**.
2. **Select Repository**: Select `relore-web` (or `abhishekafk/relore-web`).
3. **Build Settings**:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/` (or leave empty)
   - **Node.js Version**: Set environment variable `NODE_VERSION` to `20` or higher.
4. **Environment Variables**:
   Under **Settings** -> **Environment variables**, add:
   - `VITE_API_URL` = `https://content-pipeline-production-c701.up.railway.app`
   - `VITE_SUPABASE_URL` = `https://[your-project-id].supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `[your-supabase-anon-key]`
   - `VITE_USE_MOCKS` = `false`
5. **Deploy**:
   Click **Save and Deploy**. Cloudflare Pages will execute `npm run build` and publish the site in ~30 seconds.

### 3.2 Security Headers & SPA Routing
The repository includes pre-configured routing and security headers in `public/`:
- `public/_redirects`:
  ```text
  /*    /index.html   200
  ```
  Guarantees client-side routing for `/app`, `/vault`, `/search`, `/chat`, `/routine`, `/privacy`, `/terms`, etc.
- `public/_headers`:
  Enforces strict Content-Security-Policy (CSP), HSTS (`max-age=31536000; includeSubDomains; preload`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy`.

---

## 4. Alternative Hosting Options

### Option B: Vercel
1. Import repository on [Vercel](https://vercel.com/new).
2. Framework Preset: **Vite**.
3. Build Command: `npm run build`, Output Directory: `dist`.
4. Add the 4 environment variables listed in Section 2.
5. Deploy.

### Option C: Netlify
1. Import repository on [Netlify](https://app.netlify.com/).
2. Build command: `npm run build`, Publish directory: `dist`.
3. Add the 4 environment variables listed in Section 2.
4. Deploy.

---

## 5. Railway Backend CORS Configuration

For the frontend to communicate with the live Railway backend without browser CORS errors, you must allow the frontend's domain in the backend environment.

1. Open the [Railway Dashboard](https://railway.app/).
2. Select the `content-pipeline` project (`relore-v2`).
3. Go to the **Variables** tab of the backend service.
4. Update or add the `CORS_ORIGIN` variable:
   ```env
   CORS_ORIGIN=https://relore-web.pages.dev,https://your-custom-domain.com,http://localhost:5173
   ```
5. Railway will automatically trigger a zero-downtime redeploy of the container.

---

## 6. Supabase Auth Configuration

1. In the [Supabase Dashboard](https://supabase.com/dashboard/project/_/auth/url-configuration):
   - **Site URL**: `https://relore-web.pages.dev` (or custom domain).
   - **Redirect URLs**: Add both:
     - `http://localhost:5173/auth/callback` (for local dev)
     - `https://relore-web.pages.dev/auth/callback` (for production)
2. In **Authentication** -> **Providers** -> **Google**:
   - Ensure Google OAuth is enabled with your Google Cloud OAuth Client ID and Secret.

---

## 7. Post-Deployment Verification Checklist

After deploying the frontend, verify the live installation:

- [ ] **HTTPS / Security Headers**: Run `curl -I https://<your-deployment-url>/` and verify:
  - `strict-transport-security` is present.
  - `x-frame-options: DENY` is present.
  - `x-content-type-options: nosniff` is present.
  - `content-security-policy` is present.
- [ ] **SPA Routing**: Refresh directly on deep routes like `https://<your-deployment-url>/terms` and `https://<your-deployment-url>/privacy` to verify they return `200 OK` (not 404).
- [ ] **Authentication**: Open the app, click "Sign in with Google", complete authentication, and confirm redirection back to `/app`.
- [ ] **Live API Requests**: Inspect browser DevTools Network tab:
  - `GET /collections` returns `200 OK`.
  - `GET /vault` returns `200 OK`.
- [ ] **PWA Audit**:
  - In Chrome DevTools -> Application -> Manifest, verify name ("Relore"), icons, and display mode ("standalone").
  - In Service Workers, verify `sw.js` is active and running.
  - Test offline reload or install prompt.
