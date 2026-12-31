# Abishek C · Engineering Portfolio

[View the portfolio](https://abishekc.pages.dev/) · [Explore the projects](https://abishekc.pages.dev/#work) · [Get in touch](https://abishekc.pages.dev/#contact)

I’m an engineering student and freelance developer based in Chennai. I build embedded devices and web applications. This portfolio lets you try the ideas behind my projects, from turning hand movements into speech to tracking how a single sale is shared across a supply chain.

## Interactive projects

| Project | What to try | Project technologies |
| --- | --- | --- |
| [Gesture Gloves](https://abishekc.pages.dev/#process) | Choose a hand pose and follow simulated readings from two gloves through classification to text and speech. | ESP32, Bluetooth LE, Python, TensorFlow |
| [DoPayment](https://abishekc.pages.dev/#dopayment-demo) | Follow a payment split, then choose **Review** and **Expand** to inspect daily collections, supplier invoices and stock alerts. | React, Node.js, PostgreSQL (hosted demo: Django, PostgreSQL) |
| [FlipX Zero](https://abishekc.pages.dev/#lab) | Compose a 20-character message on a virtual handheld and export it as a postcard. | ESP32-S3, KiCad, Arduino C++ |

The [case studies](https://abishekc.pages.dev/#work) also cover booting Linux on RISC-V, assembling and testing circuit boards at Camware, and a robotic arm concept. The demos run in the browser with simulated inputs and sample data. DoPayment never initiates a transaction.

## How the site works

The portfolio uses HTML, CSS and vanilla JavaScript modules. Motion coordinates scroll transitions and pointer interactions. Three.js renders the headphones and processor models. Visitors can use the keyboard, enable reduced motion or browse with SVG fallbacks when WebGL 2 is unavailable.

Press **Ctrl + K** or **⌘ + K** to find a project. Use the arrow keys to move through demo stages and **Escape** to close a case study.

## Run locally

Install Node.js, npm and Python 3, then run the following from the repository root.

```sh
npm ci
npm start
```

Open [localhost on port 4321](http://127.0.0.1:4321/). The start command builds the site and serves the generated files. After editing the source, run `npm run build` in a second terminal and refresh the page.

## Source guide

| Files | Responsibility |
| --- | --- |
| [index.html](index.html), [main.css](main.css), [scene.js](scene.js) | Page structure, layout, navigation and section initialization |
| [hero.js](hero.js), [movement.js](movement.js) | Monochrome portrait, motion preferences and shared animation helpers |
| [pipeline.js](pipeline.js), [work.js](work.js) | Gesture simulation, project data and case studies |
| [dashboard.js](dashboard.js), [dashboard-view.js](dashboard-view.js) | Retailer interactions, chart rendering and local sample data |
| [bench.js](bench.js), [postcard.js](postcard.js) | Skills workbench and postcard editor |
| [build.mjs](build.mjs) | esbuild bundles and the list of assets copied to `dist/` |

## Browser checks

Run the full browser suite (it builds `dist/`, starts a local server on port 4321 and shuts it down cleanly):

```sh
npm test
```

Or, with a local server already running and `CHROMIUM` set to your Chromium executable, run individual checks:

```sh
export CHROMIUM=/usr/bin/chromium
node tests/redesign.cjs
node tests/dashboard.cjs
node tests/interactions.cjs
node tests/evolution.cjs
node tests/contact.cjs
```

The suite covers six viewport widths from 320 to 1920 pixels, keyboard and touch input, reduced motion, WebGL fallback, automated accessibility checks with axe, and unit checks for the `/api/contact` proxy function. Contact tests mock delivery through `/api/contact`.

<details>
<summary>Capture screenshots and a silent walkthrough</summary>

```sh
WIDTHS=375,1440 SCREENSHOTS=Focus-Views node tests/redesign.cjs
SCREENSHOTS=Focus-Views node tests/dashboard.cjs
npx playwright install ffmpeg
# Or point FFMPEG to a system ffmpeg executable
node tests/tour.cjs
```

The walkthrough is saved as `Abishek-Focus-Walkthrough.mp4`.

</details>

## Deployment

Cloudflare Pages builds the `main` branch with `npm run build` and publishes only `dist/`, with `functions/api/contact.js` proxying contact submissions to Formbase using the `FORMBASE_FORM_ID` secret environment variable. The public résumé is hosted separately on GitHub Pages.
