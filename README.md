# Stack!

Stack! is a mobile-first, offline block-placement puzzle with seven switchable color palettes. Choose one of three pieces, tap or drag it onto the 8 × 8 board, and complete rows or columns to clear them.

## Play

The production game is published with GitHub Pages. Once loaded, it works offline and can be installed as a PWA.

## Features

- Tap-to-place and drag-and-drop controls
- Seven complete color palettes
- Offline play and installable PWA packaging
- Automatic local save and best score
- Board reset that preserves your best score and preferences
- Sound and optional haptic feedback
- Reduced-motion and high-contrast options
- Portrait-first layout for phones
- No accounts, ads, analytics, or network dependency during play

## Local development

Requires Node.js 20 or newer.

```bash
npm run dev
```

Open `http://127.0.0.1:4173`.

## Quality checks

```bash
npm run check
npm run playtest
```

The checks cover source validation, game-engine behavior, and the production build. The playtest runs 200 seeded games to catch pacing or unwinnable-tray regressions.

## Architecture

The deterministic gameplay engine is independent from the DOM interface. Palette tokens, local persistence, synthesized audio cues, service worker behavior, and UI composition are separate modules. The design and acceptance criteria are documented in `outputs/STACK-DESIGN.md`.

## License

MIT
