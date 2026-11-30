# Vocus content synchronization

Run `node scripts/sync-vocus.mjs` from the repository root (Node 20+).
The command reads only public, published, free articles from this salon. It updates the manga shelf, article metadata, homepage latest cards, and data/vocus-sync.json together. Existing local article pages are retained; new article cards link to their Vocus originals. Comic previews without episode numbers are not treated as episodes. An incomplete EP01–EP20 source aborts the update.

This command is repeatable and must run before publishing a content refresh. It does not claim that pinned videos or games are new releases. No recurring job has been enabled.

Verify the manga season filter and pagination, the homepage latest titles/dates, and mobile navigation at 390px and 760px before deployment.
