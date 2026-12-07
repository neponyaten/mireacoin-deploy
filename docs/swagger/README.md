# Swagger API UI

Access: `/docs/swagger` (admin-only)

This route renders Swagger UI using the OpenAPI JSON served from `/docs/swagger/spec`.
The specification covers the main real project routes: auth, beta access, social feed,
profiles, shop, achievements, notifications, and admin endpoints.

Notes:
- The UI is protected server-side by the existing admin guard (`src/lib/auth/admin-guard.ts`).
- The UI loads `swagger-ui-dist` from a CDN. If you prefer a local copy, replace the CDN links in `src/app/docs/swagger/route.ts`.
