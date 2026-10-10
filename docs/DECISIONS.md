# Relore Web App — Architecture & Design Decisions (PRD Section 1.4)

### 2026-10-10: Repository and Folder Structure
- **Decision:** Place the frontend in C:\relore-main\relore-web alongside the backend in C:\relore-main\relore-v2, both contained under C:\relore-main.
- **Alternatives Considered:**
  1. Moving backend files into C:\relore-v2\backend and frontend into C:\relore-v2\frontend. Rejected: Railway builds the production backend from the repository root Dockerfile; moving files into a subfolder would break the live production build.
  2. Single shared git repo. Rejected: PRD specifies a distinct frontend repository with its own git history, build pipeline, and static hosting deployment.
- **Reason:** Keeps all Relore code unified under C:\relore-main while isolating build artifacts and preserving Railway continuous deployment for the live backend.

### 2026-10-10: Tailwind CSS v4 & Styling Pipeline
- **Decision:** Use Tailwind CSS v4 with @tailwindcss/vite and @theme CSS configuration in src/index.css.
- **Alternatives Considered:** Tailwind CSS v3 with 	ailwind.config.js.
- **Reason:** Tailwind v4 integrates natively with Vite 6/8 with zero-config compilation, faster HMR (< 200ms), and eliminates redundant postcss configuration files.

### 2026-10-10: Font Self-Hosting via Fontsource
- **Decision:** Self-host Fraunces, DM Sans, and Caveat using Fontsource npm packages.
- **Alternatives Considered:** Google Fonts CDN link in index.html.
- **Reason:** PRD Section 1.5 strictly prohibits loading fonts from third-party CDNs to protect user privacy, eliminate layout shift (CLS), and enable offline PWA usage.
