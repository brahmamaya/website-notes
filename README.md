# Physica Notes website

Static site (no build step): `index.html`, `style.css`, `app.js`, `img/`, `fonts/`.
Open `index.html` through any local server, e.g. `python3 -m http.server`.

- Hero is a real canvas: visitors can write on it (incremental drawing, no redraw per move).
- Only opacity/transform animations; `prefers-reduced-motion` respected.
- English / Hinglish toggle. No trackers, no external requests; fonts are self-hosted (Figtree, SIL OFL).
- App screenshots come from the Physica Notes app store assets.
