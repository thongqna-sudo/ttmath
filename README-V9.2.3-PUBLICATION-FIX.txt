TTMath V9.2.3 - Teacher question entry and publication fix
Based on TTMath_V9.2.3_Dashboard_GV_HS_Left.zip.

Changes:
- Ignore untouched question template rows; reject incomplete questions before saving or publishing. Preserve existing topic ID on update, MC/TF/SA, numeric zero, solution and scoring fields.
- Confirm local browser storage before claiming successful topic or bank editor save. Keep editor open on save failure.
- Bank editor waits for IndexedDB before opening; bank upload waits for local bank load, does not swallow revision write failure. Bank download rejects incomplete/mismatched lesson versions instead of replacing with partial data.
- Publication dialog distinguishes local save from confirmed server version; reads full current topic and containing folder chain rather than merely checking key. Unpublish shows pending server sync.
- Guest page loads both public topics and published folder hierarchy; custom folders and unfiled public topics become discoverable. Private/unpublished topics remain excluded from the guest UI.
- Late cloud config discovery starts teacher polling and schedules pending data. No Firebase Rules or credential changes.
- Export sources regenerated. Both dashboard positions and index.html unchanged.

Deployment: Back up the current site and database. Replace the five changed files at the existing GitHub Pages repository root: 07-cloudsync-module.js, 09-core-app.js, 19-code129-bank.js, 25-publication-guest-home.js, export-sources.js. Keep current index.html if it contains locally exported teacher authentication or custom embedded library. Keep current cloud-config.json and Firebase Rules. Do not replace a live config with the example. For standalone HTML, export again from the updated modules. Reload the deployed site with Ctrl+F5.

Checks: Existing six Node tests plus teacher-publication.cjs and bank-persistence.cjs. Tests exercise actual extracted functions with mocked DOM, storage and server responses. Chromium starts but page navigation is blocked by administrator policy; live browser, CDN imports, production Firebase, and multi-device concurrent editing are not verified. Existing shared-code permissions are unchanged; UI-level private filtering is not database-level security.
