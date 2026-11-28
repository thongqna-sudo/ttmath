TTMath V9.2.6 - SUBJECT TABS STABILITY FIX
Based on the uploaded TTMath V9.2.5 Dashboard FULL package.

ISSUE ADDRESSED
The subject navigation was built only once, 300 ms after the page load,
and its grade list depended on the library data available at that exact time.
A partial or late library response could therefore leave only some grade tabs.

CHANGES
- Always render Toan lop 6 through Toan lop 12 and the THPT exam tab.
- Keep the library's subject order when all seven grades are available; use a
  complete fallback order during startup or incomplete sync.
- Re-read each subject's root folders whenever its tab is opened, so folders
  received later from local/cloud storage are available without reloading.
- Rebuild the bar if the host layout replaces its sidebar or removes the bar.
- Stabilize responsive wrapping, height, width and overflow at desktop, tablet
  and phone sizes. All tabs remain visible; narrow screens wrap to more rows.
- Keep existing library actions, login, permissions, question banks, scoring,
  Firebase configuration and saved data unchanged.
- Synchronize the updated JS/CSS with export-sources.js for standalone export.

FILES CHANGED
17-banner-ratio-and-subject-tabs-css.css
24-subject-tabs-bar-script.js
export-sources.js

NEW REGRESSION TEST
Run: python3 tests/subject-tabs-ui.py
Checks all grade tabs with partial library data, widths 1440/1024/390/320,
late folder data, open-all, open-folder and automatic bar reconstruction.

DEPLOYMENT
For an existing GitHub Pages repository, back up the current files and replace
only the three files listed above at the repository root. Do not replace
cloud-config.json, Firebase Rules or any live database configuration.
After deployment, hard-refresh the site (Ctrl+F5) and sign in again.
For a standalone HTML export, use the application's existing export feature
after deploying the updated JS/CSS/export-sources.js files.

TEST STATUS
All existing Node .cjs tests passed. The dashboard Chromium UI test passed.
The new subject-tabs Chromium UI test passed. The separate public-render test
was not run because its required KATEX_JS environment variable was not set.
