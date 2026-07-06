# Known Bugs & Documented Gaps

Intentional trade-offs and acknowledged limitations, listed honestly so the
defense committee sees them called out rather than discovering them live.

1. **Session restore recovers only the Access Token, not the full user
   profile.** On a hard page reload, `AuthProvider` calls `/api/auth/refresh`,
   which by design returns only a fresh access token — not `firstName`/`isAdmin`.
   *Production fix:* add `GET /api/auth/me`, called once after a silent refresh,
   to repopulate `user` without embedding personal data in the JWT.

2. **Reload briefly shows "Admin access required" before the session restores.**
   `isLoading` starts `true` and the restore is async. *Fix:* render a skeleton
   keyed off `isLoading` instead of the restricted view.

3. **Stateless logout does not instantly revoke the Access Token.** Logout
   clears the refresh cookie, but an already-issued access token stays valid
   until it expires (≤15 min). *Fix:* a short-lived Redis denylist if instant
   global revocation is ever required.

4. **A mock SOS can return 0 candidates.** The random incident may land beyond
   `SIM_RADIUS_METERS` from every LoRa device — expected, not a crash. Trigger
   again. Non-LoRa defibrillators never appear on the map (they have no radio to
   broadcast a position), by design.

5. **OpenRouteService is an external dependency.** Without an `ORS_API_KEY`, or
   if ORS is unreachable / rate-limited, routing silently falls back to the
   offline grid router (which does not follow streets). The backend logs a
   warning on each fallback. Free-tier limits: ~2,000 requests/day, 40/min.

6. **Marketing content edits are last-write-wins.** The content editor has no
   optimistic-locking; two admins saving at once would overwrite each other.
   Acceptable for a single-operator tool.

7. **The `start.bat` launcher trusts its own step order.** If the databases are
   slow to accept connections, an early run can seed before Postgres is ready.
   If login fails right after first launch, run `npm run seed` in `backend/`
   manually once the DB is up, then retry.
