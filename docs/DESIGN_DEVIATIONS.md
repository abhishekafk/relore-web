# Relore Web App - Design Deviations Log (PRD Section 6.1)

All intentional deviations from design boards (`board-a-onboarding.png`, `board-b-app.png`) are logged here with rationale, date, and requirement source.

| # | Board Element | Production Relore Implementation | Rationale | PRD Section |
|---|---|---|---|---|
| 1 | Notification bell icon in header | Removed completely | Relore v1 has no notification push system; saves sync silently via Instagram DM. Eliminates non-functional dead UI. | 6.1 item 1 |
| 2 | Play icon button on reel cards | Removed completely | Videos are permanently deleted from server post-processing; only static thumbnails exist. Showing a play icon creates a false affordance. | 6.1 item 2 |
| 3 | Desktop sidebar navigation for collections | Horizontal scrolling / wrapping collection tiles | Unifies mobile and desktop into single consistent layout model (PRD 2.2 Goal 3). Collections remain accessible tiles everywhere. | 6.1 item 3 |
| 4 | Bot handle listed as @relore or generic | Verified as `@relore.ai` | Official Instagram bot username configured in production. | 6.1 item 4 |
| 5 | Profile menu showing bot as linked account | Only shows user's connected personal Instagram handle | Prevents confusing the user's account with the Relore ingestion bot. | 6.1 item 5 |
| 6 | Failed card reason: "private account" | "Couldn't save — private or unavailable. Only public reels can be saved right now." | Avoids inaccurate blame when reels are expired, geo-restricted, or audio-muted. | 6.1 item 6 |
| 7 | Board low-contrast grey text (< 12px) | Minimum 14px body text, ink token (#2A2623) with >= 6:1 contrast | Meets WCAG 2.2 AA / AAA readability on warm cream (#FBF5E9) canvas. | 6.1 item 7 |
| 8 | Direct unconfirmed deletion/unlinking | Modal confirmation dialogs for remove-save, unlink, and delete-account | Prevents catastrophic accidental data loss on mobile touch screens. | 6.1 item 8 |
| 9 | Ask bar without explicit Ask affordance | Visible "✦ Ask" pill button alongside search input; Enter triggers Search | Disambiguates hybrid semantic query vs full-text keyword retrieval. | 6.1 item 9 |
| 10 | Unsorted collection list | Horizontal tile row with 'Inbox' permanently pinned first | Unfiled saves must always be immediately accessible within 1 tap. | 6.1 item 10 |
| 11 | Board black "Get started with Google ->" button | Official Google Identity branded button ("Continue with Google", multi-color G logo, white bg, ink border) | PRD Section 5.3 explicitly states Google's official sign-in branding guidelines win over the board. | 5.3, 1.1 |
| 12 | Marketing navigation links (For creators, FAQs) | Streamlined single-action Welcome page with Terms & Privacy footer | Eliminates non-functional links, preserves high-conversion focus into onboarding. | 5.3 |
