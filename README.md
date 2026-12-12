# Physica Notes website

Static site (no build step): `index.html`, `style.css`, `app.js`, `img/`, `fonts/`.
Open `index.html` through any local server, e.g. `python3 -m http.server`.

- Hero is a real canvas: visitors can write on it (incremental drawing, no redraw per move).
- Only opacity/transform animations; `prefers-reduced-motion` respected.
- English / Hinglish toggle. No trackers, no external requests; fonts are self-hosted (Figtree, SIL OFL).
- App screenshots come from the Physica Notes app store assets.

## Updating

When you change `style.css` or `app.js`, bump the `?v=` number on their links in `index.html`. GitHub Pages caches files for a few minutes, and without a new number a visitor can get the new page with the old styles.

## Photo credits
`img/photos/*.webp` are cropped from free Pexels photos (Pexels licence: free to use, no attribution required): student 6147369, teacher 7092613, office 5553050.

Photo credits (Made for everyone avatars, Pexels, free licence): student 5212324, teacher 5212320, anyone 3769021.
