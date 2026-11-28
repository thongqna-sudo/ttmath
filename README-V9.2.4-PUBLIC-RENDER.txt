TTMath V9.2.4 - Public lesson rendering repair
Based on TTMath_V9.2.3_Fix_Nhap_Cau_Hoi_Xuat_Ban.zip.

Root cause: the public preview used plain()/textContent on question content.
This left Word image/table tokens visible and stripped HTML formatting. It also
called renderMathInElement, but the page loads KaTeX core, not its auto-render extension.

Changes:
- Public questions, options and group data use the existing formatMathAndChemHTML.
- Rebuild passive HTML, MathML, KaTeX SVG paths and embedded image elements with
  an allowlist before inserting in the public page; do not attach untrusted HTML.
  External image URLs, event handlers, script and interactive markup are not allowed.
- Restore embedded image/table tokens, inline/display LaTeX, MC A-D, TF a-d,
  short-answer blank, and group stimuli. No answer/solution is added to the preview.
  Existing public transport/database permissions are unchanged.
- Public preview images maintain original width (when saved) and aspect ratio,
  with responsive limits instead of the banner image size; mobile tables scroll.
- If KaTeX arrives late, reload it through the existing library loader and repaint
  the currently opened lesson without changing navigation. Network failure is shown.
- The export bundle contains the same updated JS and CSS.

DEPLOYMENT
1. Back up the live site. At the existing repository root, replace ONLY:
   25-publication-guest-home.js
   20-guest-home.css
   export-sources.js
2. Keep the existing index.html, cloud-config.json, Firebase Rules and other files.
   The full ZIP is also provided for backups/new deployments. Do not overwrite
   a customized index.html or live cloud-config.json with generic files.
3. After GitHub Pages deployment, open the public page in a private window or
   Ctrl+F5. Already published topics need no republishing if their stored image,
   table and LaTeX data are intact. If a particular image was already truncated or
   missing on the server, restore it from the original lesson and republish.
4. Standalone HTML: use the application's existing export feature after updating.

TEST RESULTS
- Eight existing Node .cjs suites pass.
- New isolated Chromium browser test: actual core formatter + actual public
  renderer + local KaTeX 0.16.27 (deployment uses existing CDN 0.16.9).
  Verified decoded embedded PNGs, actual KaTeX HTML/MathML, Word table, question
  group, MC/TF/SA, invalid token handling, passive markup filtering, no answer or
  solution rendered, public-only preview and late KaTeX recovery; widths 390/1280.
- Browser test uses a mocked public data source. Production Firebase, live GitHub
  Pages, production CDN/network, and the actual posted lesson were not tested.
  The ZIP contains no production configuration or original published topic data.
