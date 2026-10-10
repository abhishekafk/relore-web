# Relore Web App — Parking Lot (Future Enhancements & Out of Scope)

Per PRD Section 1.5 and Section 15, features and architectural ideas that are out of scope for the v1 web application are cataloged here for future milestones.

---

## 1. Features Deferred from v1

### 1.1 Persisted Routine Storage ("Save Routine")
- **Status**: Deferred (P2).
- **Description**: Ability to save generated synthesized routines to a persistent user routine library.
- **Backend Requirement**: Requires a dedicated database table (`user_routines` joined to `user_id`, steps JSONB, and source citations).
- **Current v1 Behavior**: Routines are generated on demand via `POST /routine` and presented in an interactive session view with copy-to-clipboard functionality.

### 1.2 Custom Collection Color Picker
- **Status**: Deferred (v1 uses deterministic assigned palette).
- **Description**: Allowing users to manually choose hex codes or color pickers per collection.
- **Reason**: The curated 12-palette deterministic rotation preserves the cream aesthetic and guarantees WCAG 2.2 AA contrast ratios (> 5:1).

### 1.3 Magic Link Email Login
- **Status**: Deferred (P2).
- **Description**: Passwordless email magic-link sign-in alongside Google OAuth.
- **Current v1 Behavior**: Google OAuth is the primary modern authentication path; throwaway/password auth is available for internal test automation.

### 1.4 Native Store Wrapper (Capacitor / React Native)
- **Status**: Deferred (P3).
- **Description**: Packaging the web application for the Apple App Store or Google Play Store.
- **Current v1 Behavior**: Progressive Web App (PWA) with standalone display mode, web manifest, service worker precaching, and Android Web Share Target (`/share`).

### 1.5 Bulk Vault Organization Actions
- **Status**: Deferred (P2).
- **Description**: Multi-select checkboxes to move 20+ saved items to a collection at once.
- **Current v1 Behavior**: Direct individual collection assignments via Reel Detail drawer, plus AI-assisted proposed actions during Ask conversation.

### 1.6 Frontend Sentry Error Reporting
- **Status**: Configured, inactive unless `VITE_SENTRY_DSN` is set.
- **Current v1 Behavior**: React Error Boundary catches client exceptions gracefully with a user-friendly retry screen. Sentry activates automatically in production if an owner DSN is configured.
