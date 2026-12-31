# Abishek C | Professional Portfolio

A single-page portfolio of embedded devices, machine learning and software projects. The site uses vanilla JavaScript, Motion, Three.js and an esbuild build step. Its fonts, portrait, illustrations, case studies, and project index are served locally. Résumé links open the existing public GitHub Pages copy.

## Run the site

With Node.js, npm and Python 3 available, run the following from the source folder.

```sh
npm ci
npm start
```

Open [the local preview](http://127.0.0.1:4321/). Run `npm run build` to regenerate the static website in `dist/` without starting the server. To preview the prebuilt archive, extract it and run `python3 -m http.server 4321 --bind 127.0.0.1` from the folder containing `index.html`. Use HTTP for full canvas and clipboard functionality.

## Explore

- Tap the studio headphones to lift them, or tap the greeting. Scroll to rotate the headset and open FlipX Zero or DoPayment. Hardware and software in the headline open matching workbench categories. This portfolio is silent. The portrait uses a local WebGL 2 model when available and SVG artwork for reduced motion and unsupported browsers.
- Hover over the portrait or focus the headphones to reveal the monochrome portrait underneath the code. The background cycles through electronics and computer science terms. Move between the navigation links to preview their destinations.
- At `#process`, follow the Gesture Gloves from Sense through Translate. Scroll, swipe across the demo or select a stage with arrow keys, Home and End. Choose a pose and open the case study to keep exploring it.
- At `#dopayment-demo`, follow the Daily Fresh Mart retailer through Collect, Organize, Split, Track and Review. Choose Review to scroll through the daily chart, payments, supplier invoices and best sellers. Expand opens a larger dashboard. Use the search button or Ctrl/Command + K inside the dashboard, arrow keys to navigate results and chart days, and Escape to close details. Switch between light and dark using the sun and moon. The demo uses local sample data and read-only previews. No transactions are submitted. Use the live demo link to open the full service. Short screens and reduced motion use unpinned controls.
- Choose a milestone to jump to its details. In Work, try the four inline simulations and open any of six case studies.
- Swipe across Gesture Gloves or use the left and right arrow keys on a pose. The wrist meters represent simulated sensor readings. The selected gesture carries into the case study. There, switch between Sense, Connect, Collect, Train and Translate. Hold the sample button in Collect for 1.1 seconds to simulate collecting 60 frames. With reduced motion, activate it once.
- Search or save a repository in the GitHub archive. Use left and right arrows on categories or pages, and up and down arrows on repository headings. Escape folds the selected entry. Saved links stay in this browser.
- In Play, drag an electronic part or move it with arrow keys. Use Auto layout to reset or Scatter to mix the objects. Choose Skills for ten categories, with practical descriptions, project links and learning interests. Type a category name or browse with arrow keys. Confirm with Enter or Space, or cancel with Escape.
- Open FlipX Postcard at `#lab`. Enter up to 20 printable ASCII characters. Use left and right on the handheld to choose art, up and down to choose ink, and OK to prepare an 800 × 1120 PNG. The message stays in the browser. Back or Edit returns to the composer.
- Use Ctrl/Command + K or the mobile menu to search. Press Escape to close a dialog. Reduce motion in the footer or through the system setting.

## Contact and publishing

The email address opens Gmail. The message dialog sends through FormSubmit and retains the draft when submission cannot be confirmed. The recipient must activate delivery with FormSubmit before live messages can be received. Automated tests mock provider responses.

Publish only `dist/`. The project root contains private and development files. Never package the private ATS résumé. For Git-based deployment, set the production branch to `main`, the build command to `npm run build` and the output directory to `dist`.

## Verification

Start the local preview first. The checks use Chromium and accept `PREVIEW` and `CHROMIUM` environment overrides.

```sh
CHROMIUM=/usr/bin/chromium node tests/contact.cjs
SCREENSHOTS=Focus-Views node tests/redesign.cjs
SCREENSHOTS=Focus-Views node tests/interactions.cjs
node tests/evolution.cjs
SCREENSHOTS=Focus-Views node tests/dashboard.cjs
npx playwright install ffmpeg
node tests/tour.cjs
```

The responsive checks cover 320, 375, 768, 1067, 1440 and 1920 pixels, including reduced motion, WebGL fallback, keyboard interaction, dialogs and an automated axe scan. Set `WIDTHS=375,1440` to run a subset. The interaction checks cover 320px, landscape, resizing, interrupted transitions, simulated devices and postcard validation. The navigation checks exercise anchor navigation, reverse scrolling, workbench links, static layouts and a touch swipe. Their local timing samples are diagnostic only. The walkthrough writes a silent `Abishek-Focus-Walkthrough.mp4`.

## Source layout

The entry point is `scene.js`. The inline demos start in `pipeline.js` (initGloves) and `dashboard.js` (initDashboard). The local sample data and view templates live in `dashboard-view.js`. The Gloves case study in `work.js` reuses initPipeline and its model scores. The résumé is hosted separately. The `movement.js` helpers coordinate scroll progress, reveals and motion preferences. The lazy ES module built from `chip.js` includes `studio.js` so the chip and headset share one copy of Three.js. The main bundle and this module are generated by `build.mjs`. Edit source files and rebuild before previewing. Add new static assets to the build allowlist.
