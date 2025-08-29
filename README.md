## Typospeed

A lightweight, frontend-only typing practice app built with React and Vite. It provides quick typing tests, real-time WPM and accuracy metrics, and a clean, responsive UI.

### Features
- Quick-start tests (1, 3, 5 minutes) and practice lessons
- Real-time metrics: WPM, accuracy, time progress
- Polished UI with cards, accessible buttons, and theme tokens
- Works entirely in the browser; no backend required

### Getting started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```
3. Open the app at the URL shown in the terminal (usually `http://localhost:5173`).

### Scripts
- `npm run dev`: Start Vite dev server
- `npm run build`: Production build
- `npm run preview`: Preview the production build locally

### Project structure
```
typospeed/
  ├─ public/
  └─ src/
     ├─ components/
     │  ├─ Header.jsx
     │  ├─ Home.jsx
     │  ├─ TypingGame.jsx
     │  └─ Multiplayer.jsx
     ├─ data/
     │  ├─ texts.js
     │  └─ words.js
     ├─ utils/
     │  └─ metrics.js
     ├─ App.jsx
     ├─ index.css
     └─ main.jsx
```

### Customize the look
Theme tokens are defined in `src/index.css` under `:root` (e.g., `--bg`, `--text`, `--accent`). Adjust these to change colors, borders, and surfaces. Light-mode variants are defined under `@media (prefers-color-scheme: light)`.

### License
MIT

