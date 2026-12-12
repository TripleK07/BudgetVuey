# Firestore reads and future improvements

## Implemented on dev (December 12, 2026)

- Reuse server query results in memory for 30 seconds (maximum 100 document-query entries and 100 aggregate entries). Identical in-flight reads share a promise. Query identity includes the user/ledger collection path, filters, ordering and pagination cursor.
- No new localStorage, IndexedDB, offline persistence, service-worker caching or queued-write mechanism. Snapshots with pending local writes are not retained in the application read cache. Existing Firebase writes are still awaited before transaction dialogs report success.
- Invalidate reads after successful transaction, category, payment-method, budget and ledger writes, and on authentication changes/logout. Clearing while a fetch is pending cannot restore the old cache entry.
- Clear memory reads and reload visible dashboard/transaction components when the browser tab becomes visible again. TTL applies on the next read; it does not poll or refresh a screen every 30 seconds. Other-device changes can remain unseen while a screen stays open; reload or leave/return to refresh.
- Show monthly metrics and recent activity first. Reuse this date-ordered month query for matching history pages and totals within the memory cache window. The yearly chart loads separately with server sums for uncached months (normally 11). This trades additional aggregate requests on very small ledgers for fewer downloaded documents on busy ones. Existing amounts must be numeric for server sums.
- History stores a read-only preview of up to 50 confirmed rows in sessionStorage. It is scoped to user, ledger and exact dates, and cleared after 30 minutes or a scope mismatch. It includes descriptions and amounts, excludes notes and is cleared on logout and successful app writes. Preview rows cannot be edited. Reconnecting refreshes visible financial screens. Offline transaction saves and deletes are disabled when the browser reports offline. A connection lost during submission can still delay server acknowledgement.
- Missing ledger and preferences load concurrently after authentication. The custom history date picker loads on demand.
- Use server `sum(amount)` for Income/Expense and a separate `count()` for the selected date range when history has more pages. Small fully loaded periods calculate totals from the already fetched documents. Loading another page does not request totals again; resets after edits/deletes, date/ledger changes and foreground refresh do.
- Request one extra row to detect the next page. Only if the last day is split, fetch the rest of that day and check for earlier entries concurrently. Avoid downloading and discarding up to a page of the next day's entries. A day with many entries can still exceed the nominal 50-entry page size.
- Ignore superseded dashboard, history and total responses after date/ledger changes or component unmount.

## Deployment and verification

The aggregate query uses the Transactions composite index in `firestore.indexes.json`. The Firebase config now references it. Deploy to the intended Firebase project using:

```sh
firebase deploy --only firestore:indexes --project YOUR_PROJECT_ID
```

Review existing remote indexes when using the CLI; retain unrelated indexes. Wait for the index to finish building. If Firebase supplies a different required-index link for the project's configuration, use that exact definition and keep the checked-in configuration aligned.

Until the index is ready, yearly chart sums and totals fall back to a cached server date-range read, preserving functionality but not the aggregation read savings. Other errors remain visible as loading failures. No remote index or security-rule deployment is performed by the code change itself.

Run `node --test tests/*.test.mjs` and `npm run build` locally. Then verify with a test ledger: add/edit/delete income and expense, change a transaction's month, switch ledgers rapidly, load multiple pages (including a day with more than 50 entries), revisit screens, return from another tab, sign out/in, and simulate offline saves. Verify totals against source documents and confirm the aggregate-index fallback warning disappears after deployment. Build/unit checks do not verify production security rules or actual billed reads.

Browser performance measures include `navigation:auth`, `history:first-page`, `history:more`, `overview:month` and `overview:year`. Inspect them with `performance.getEntriesByType('measure')` on cold and repeat visits. Year timing includes the monthly load. Timings are local and exclude rendering. No account IDs or financial details are sent to analytics.

Use Firebase Console → Firestore → Usage to compare representative days before and after release. Record transaction volume, dashboard visits, and pagination usage alongside reads; avoid claiming measured savings without this baseline.

## Recommended next steps

1. **Investigate reported disappearing transactions.** Record save failure codes and confirmation timing without logging sensitive financial content. Reproduce on mobile/PWA, slow connections, refresh during saving, and account/ledger changes. Check server documents after confirmed saves. Asset caching alone is not evidence of the cause.
2. **Monthly summary documents when volume warrants it.** Store income, expense, count and category/payment breakdowns per ledger/month. A yearly dashboard can then read about 12 summary documents. Backfill existing data and provide reconciliation. Atomically update transactions and summaries; edits moving between months/categories must reverse old contributions and apply new ones. Design security rules to validate client-maintained summaries, or assess a trusted backend and its billing requirements. Do not introduce asynchronous summary updates without a recovery strategy.
3. **Measure chart performance.** The dashboard now uses native HTML and CSS bars. Compare loading times on mobile before removing unused chart dependencies.
4. **Reduce setup and budget reads further if measured.** Year-budget loading currently reads all budget documents before selecting the year. Consider indexed date queries after checking historical document consistency. Current cache invalidation deliberately clears all reads after a write; narrow it by user/ledger/resource only if needed.
5. **Cross-device freshness.** If immediate updates become necessary, compare small targeted listeners or version documents against current foreground refresh. Avoid broad transaction listeners without measuring reconnection reads.
6. **Before a public launch.** Version and test the deployed security rules, validate numeric amounts and ownership, plan App Check and abuse controls, monitor quotas, and test supported indexes in an emulator/staging project. Existing rule enforcement is not established by this repository review.

## References

- Free quota and monitoring: https://firebase.google.com/docs/firestore/quotas
- Aggregation behavior: https://firebase.google.com/docs/firestore/query-data/aggregation-queries
- Document/index reads and listener billing: https://firebase.google.com/docs/firestore/pricing
