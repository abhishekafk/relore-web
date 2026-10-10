# Relore Web App — Owner Tasks (Human Actions Required)

Per PRD Section 14 and Phase 1 specifications, the following tasks require human owner action, administrative credentials, or external dashboard configuration.

---

### 1. GitHub Repository for Frontend (`relore-web`)
- [ ] Create a new private GitHub repository: `https://github.com/abhishekafk/relore-web`.
- [ ] In `C:\relore-main\relore-web`, add the remote and push `main`:
  ```bash
  git remote add origin https://github.com/abhishekafk/relore-web.git
  git push -u origin main
  ```

### 2. Static Hosting Deployment (Cloudflare Pages or Netlify)
- [ ] Connect the `relore-web` repository to Cloudflare Pages or Netlify.
- [ ] Configure build settings:
  - Framework: **Vite**
  - Build command: `npm run build`
  - Output directory: `dist`
- [ ] Configure Environment Variables from `.env.example`:
  - `VITE_SUPABASE_URL`: `https://[supabase-project].supabase.co`
  - `VITE_SUPABASE_ANON_KEY`: `[supabase-anon-key]` *(never service-role!)*
  - `VITE_API_URL`: `https://content-pipeline-production-c701.up.railway.app`
  - `VITE_INSTAGRAM_BOT_HANDLE`: `relore.ai`
  - `VITE_FEATURE_SUGGESTIONS`: `true`

### 3. Railway Backend: Set `CORS_ORIGINS` (Phase 1 Requirement)
- [ ] Open the Railway Dashboard for project `content-pipeline` (`relore-v2`).
- [ ] Navigate to **Variables** and add/update:
  - `CORS_ORIGINS`: `<your-production-pages-domain>,http://localhost:5173` (comma-separated, e.g. `https://relore-web.pages.dev,http://localhost:5173`).
- [ ] Trigger a redeploy on Railway so the backend begins allowing CORS preflight requests from the production frontend origin.

### 4. Supabase Dashboard: Google OAuth & Redirect URLs
- [ ] Open the Supabase Project Dashboard -> **Authentication** -> **URL Configuration**.
- [ ] **Site URL**: Set to production frontend domain (e.g. `https://relore-web.pages.dev`).
- [ ] **Redirect URLs**: Add both:
  - `http://localhost:5173/auth/callback` (for local development)
  - `https://relore-web.pages.dev/auth/callback` (for production)
- [ ] In **Authentication** -> **Providers** -> **Google**:
  - Enable Google provider.
  - Paste Google Client ID and Google Client Secret (from step 5).

### 5. Google Cloud Console: OAuth Client & Consent Screen
- [ ] Go to Google Cloud Console -> **APIs & Services** -> **OAuth consent screen**.
  - Set App name to **Relore**.
  - Add User support email and Developer contact info.
  - Add authorized domains (e.g. `supabase.co` and your production domain).
  - Add links to `/privacy` and `/terms`.
- [ ] Go to **Credentials** -> **Create Credentials** -> **OAuth Client ID**:
  - Application type: **Web application**.
  - Authorized redirect URIs: Add Supabase callback URL `https://[project-ref].supabase.co/auth/v1/callback`.
  - Copy Client ID and Secret back to Supabase Dashboard.

### 6. Legal & Branding Review
- [ ] Review the generated Terms of Service (`/terms`) and Privacy Policy (`/privacy`) drafts.
- [ ] Check branding / trademark availability: Note that an existing company at `relore.ai` operates in an adjacent AI space; verify domain and handle strategy.

### 7. Device & Real-World Testing
- [ ] Test on an Android phone:
  - Add to Home Screen (PWA install).
  - Share a reel via Android native Share Sheet -> Relore share target.
- [ ] Test on an iPhone:
  - Add to Home Screen via Safari Share -> "Add to Home Screen".
  - Verify standalone display mode and safe area insets.

### 8. Meta Instagram Bot Public Verification (Separate Track)
- [ ] When ready for public users beyond test IG accounts, submit the Meta App for App Review:
  - Request `instagram_manage_messages` permission.
  - Complete Meta Business Verification.

### 9. Account Deletion Policy
- [ ] `DELETE /account` is implemented and verified in the backend (Phase 1 Task G6).
- [ ] Confirm retention requirements and privacy consent before public launch.
