# Chanthuru S R — React 3D portfolio

React + Vite + Three.js. The hero contains a real WebGL scene, with pointer interaction, pause control, reduced-motion support and a fallback when WebGL is unavailable.

## Run locally

```sh
npm install
npm run dev
```

Open the localhost URL printed by Vite. Opening `index.html` directly is not supported by the React development build.

## Production

```sh
npm run build
npm run preview
```

Deploy to Vercel using the Vite preset, build command `npm run build`, output directory `dist`.

Edit profile content and certificate links in [src/main.jsx](src/main.jsx), styles in [src/styles.css](src/styles.css), and the 3D scene in [src/Scene.jsx](src/Scene.jsx). The resume link is retained from the existing live portfolio; confirm that document is up to date before publishing.
