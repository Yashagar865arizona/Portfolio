# yashagarwals.com

Static site, served by GitHub Pages from `main`. The previous site is on the `old-site` branch.

- `index.html` is the page. `work/` holds the five concept sites.
- `src/` is the source for the 3D digger and the timber joint. It is bundled into `lib/` with esbuild (`--bundle --minify --format=iife`), and needs `three` and `gsap`.
- `lib/bot.js` is the sample chatbot. It is hand written and not bundled.
