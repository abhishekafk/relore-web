# Relore Web App — API Discrepancies Log (PRD Section 4.1)

Comparison between backend docs (docs/API.md) and live captured responses from https://content-pipeline-production-c701.up.railway.app:

| Endpoint | Docs Shape | Live Response Shape | Discrepancy / Action |
|---|---|---|---|
| GET /health | { status, version, timestamp } | { status: 'ok', version: '<commit_sha>', timestamp: '...' } | **Matches.** Verified live commit hash and ISO timestamp. |
| GET /account/linked-instagram-accounts | { accounts: [...] } | { accounts: [] } | **Matches.** Empty array returned for new user. |
| POST /account/generate-linking-code | { code, expires_at } | { code: 'RL-XXXXXX', expires_at: '...' } | **Matches.** Code is 6 alphanumeric characters prefixed with RL-. |
| GET /collections | { collections: [...], inbox_count } | { collections: [...15 system categories...], inbox_count: 0 } | **Matches.** Returns canonical system collections seeded with item_count: 0. |
| GET /vault | { items: [...], pagination: { page, limit, total, totalPages } } | { items: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 1 } } | **Matches.** 	otal is present as required by PRD Section 5.4. |
| POST /search | { results: [...] } | { results: [] } | **Matches.** Empty array returned when no items match query. |
| CORS Headers | Allowlist headers | Currently defaults to standard Express without client origin allowlist | **Phase 1 Action:** Must add CORS origin allowlist (CORS_ORIGINS) to backend per G1. |
