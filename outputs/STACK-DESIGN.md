# Stack!

## Product and Game Design Document

**Status:** Initial product definition  
**Platform:** Mobile-first Progressive Web App (PWA)  
**Mode:** Single-player, offline-first  
**Core differentiator:** Players can change the block colors by choosing from curated color palettes.

## 1. Product Summary

Stack! is a relaxed block-placement puzzle game designed for short, repeatable play sessions. Players drag one of three available pieces onto a square board. Completing a full row or column clears it and awards points. The session ends when none of the available pieces can be placed.

The game works without an account or internet connection. Its signature feature is visual personalization: players can instantly change the color palette used by the board, pieces, effects, and interface. This makes Stack! feel personal while keeping the rules easy to understand.

### Product promise

> A satisfying block puzzle that is always ready to play and always looks the way you want it to.

## 2. Goals

- Deliver a polished puzzle game that starts quickly and works offline.
- Make block color customization meaningful, visible, and effortless.
- Support comfortable one-handed and two-handed play on phones.
- Encourage repeat sessions through score chasing and lightweight personal records.
- Install cleanly as a PWA on iOS, Android, and desktop browsers.
- Keep the first release private by default: no account, tracking, or network connection required for gameplay.

## 3. Non-Goals for Version 1

- Multiplayer, leaderboards, chat, or social accounts
- Cloud saves or cross-device synchronization
- Real-money purchases or a virtual currency
- Daily challenges, campaigns, levels, or narrative progression
- User-created palettes or free-form color editing
- Advertising that interrupts active play

These may be evaluated after the core game demonstrates strong replay value.

## 4. Target Players

### Primary player

A casual mobile player who wants a quick, low-pressure puzzle during breaks, commutes, or downtime. They expect the game to resume immediately and may have unreliable connectivity.

### Secondary player

A player who enjoys customizing phone themes, wallpapers, and app colors. They choose Stack! over similar puzzle games because its appearance can match their mood or device.

## 5. Core Gameplay

### Board

- The playfield is an **8 × 8 square grid**.
- Empty cells show the selected palette's board background and grid treatment.
- Occupied cells use colors from the active palette.
- The board remains fully visible above the piece tray on supported phone sizes.

### Turn structure

1. The player receives three pieces.
2. The player drags any piece to a valid position on the board.
3. The placed piece becomes fixed.
4. Every completed row and column clears simultaneously.
5. Points and any combo bonus are awarded.
6. After all three pieces have been placed, a new set of three appears.
7. The game continues until none of the remaining pieces has a valid placement.

Pieces cannot be rotated in version 1. This keeps the interaction simple and the piece generator easier to balance.

### Placement behavior

- Touching or pressing a piece lifts it above the finger or pointer.
- A translucent preview appears over the nearest board cells.
- A valid preview uses the palette's positive highlight color.
- An invalid preview uses a distinct warning treatment, not color alone.
- Releasing over a valid position places the piece.
- Releasing elsewhere returns it to the tray without penalty.
- A tap-to-place accessibility option is planned after version 1 usability testing.

### Piece set

Version 1 includes a controlled set of familiar geometric pieces:

- Single cell
- Two- through five-cell horizontal and vertical lines
- Small squares and rectangles
- L shapes
- T shapes
- Corner and staggered shapes

Each shape definition is stored as relative grid coordinates. The generator must avoid producing impossible opening sets and should reduce obviously unfair sequences without guaranteeing an available move.

### Scoring

- **Placement points:** 1 point per cell placed.
- **Clear points:** 10 points per completed line.
- **Multi-line bonus:** additional points when one placement clears two or more lines.
- **Combo:** consecutive scoring placements increase a visible multiplier; a placement that clears no line resets it.
- **Best score:** saved locally and updated immediately.

The launch scoring formula is: one point per cell, ten points per cleared line, fifteen bonus points for each additional line cleared by the same placement, and five combo points for each consecutive clear after the first. A placement that clears no line resets the combo. The scoring UI shows why the total increased without slowing the game.

### Game over

The game ends only when no remaining tray piece fits anywhere on the board. The results sheet shows:

- Final score
- Best score, including a clear new-best state
- Lines cleared
- Highest combo
- Play again button
- Palette shortcut

Closing the results sheet is not required before starting a new game.

## 6. Color Palette System

Color customization is the product's main differentiator and must be available before the first game.

### Palette contents

Each palette is a complete visual theme with tokens for:

- Page background
- Board surface
- Empty grid cells
- Block colors
- Placement preview
- Clear animation
- Primary and secondary text
- Buttons, focus states, and warning states

Palettes change presentation only. They never change scoring, difficulty, or piece generation.

### Launch palette set

| Palette | Character | Example direction |
|---|---|---|
| Stack Classic | Bright and playful | Blue, green, yellow, coral |
| Sunset | Warm and energetic | Orange, rose, gold, plum |
| Ocean | Cool and calm | Navy, cyan, seafoam, aqua |
| Forest | Natural and grounded | Pine, moss, fern, amber |
| Candy | Soft and cheerful | Pink, lavender, mint, peach |
| Mono | Minimal and neutral | Charcoal, gray, white |
| High Contrast | Accessibility-first | Near-black, white, yellow, cyan |

Final color values require contrast testing on real devices. Color must not be the only signal for valid placement, invalid placement, selection, or game over.

### Palette picker

- Available from the home screen, pause sheet, and game-over sheet.
- Shows a miniature board preview rather than color swatches alone.
- Applies a palette immediately so players can preview it in context.
- Saves the selection locally.
- Does not reset or interrupt the current game.
- Includes palette names for players who cannot distinguish every color.

### Future customization

Possible later additions include unlocked palettes, automatic light/dark variants, seasonal sets, and a custom palette builder. None should compromise readability or create pay-to-win behavior.

## 7. Experience and Screen Design

### Visual direction

Stack! should feel clean, tactile, and cheerful. Blocks have a small radius, subtle depth, and short responsive animations. The selected palette supplies the personality; the surrounding interface stays restrained so the board remains the focal point.

The visual identity must be original. Do not copy another game's logo, illustrations, screen layout, sound effects, animations, or store materials.

### App structure

```text
Launch
  ├── Resume current game
  └── Home
       ├── Play
       ├── Palette picker
       └── Settings

Game
  ├── Pause sheet
  ├── Palette picker
  └── Game-over sheet
```

### Home screen

- Stack! wordmark
- Large **Play** or **Continue** button
- Current palette preview and **Colors** button
- Best score
- Settings button
- Small offline-ready status only when useful; avoid technical wording

### Game screen

- Compact top bar with score, best score, and pause
- Centered square game board
- Three-piece tray within comfortable thumb reach
- Reserved feedback area for combo and score messages
- No banner, navigation bar, or browser-like chrome inside the app UI

### Responsive behavior

- Primary design target: phones from 320 CSS pixels wide upward.
- Respect safe areas, display cutouts, and browser toolbars.
- Use portrait orientation as the primary layout.
- On wider screens, constrain the game to a phone-like maximum width rather than stretching the board excessively.
- Landscape remains usable but is not the primary competitive layout.
- Prevent accidental page scrolling and text selection during board interaction.

## 8. Motion, Sound, and Haptics

### Motion

- Piece lift: immediate scale and shadow response
- Placement: short settle animation
- Line clear: quick sweep or collapse, under 300 ms
- Combo: restrained pulse near the score
- Palette change: brief crossfade without resetting game state

Honor `prefers-reduced-motion` by replacing movement with simple state changes or fades.

### Sound and haptics

- Distinct sounds for pick-up, placement, line clear, combo, invalid drop, and game over
- Sound begins on by default; the setting persists locally
- Optional vibration/haptic feedback where browser support exists
- Never require sound or vibration to understand game state

## 9. Offline-First PWA Requirements

### Installation

- Valid web app manifest with app name, short name, theme colors, icons, and standalone display mode
- Icons supplied at required sizes, including maskable variants
- Installable from supported mobile browsers
- Clear, non-blocking install guidance when the browser does not expose an automatic prompt

### Offline behavior

- The complete game shell, styles, fonts, sounds, palette data, and icons are cached after the first successful load.
- After installation or initial caching, all gameplay works in airplane mode.
- No critical runtime asset is loaded from a third-party CDN.
- The service worker uses versioned caches and removes obsolete caches safely.
- An interrupted update never destroys the current game.
- When a new version is ready, the player receives a small **Update ready** prompt between games or while paused.

### Local persistence

Persist locally:

- Current board and tray
- Current and best scores
- Combo state and basic session statistics
- Selected palette
- Sound, haptic, and reduced-motion preferences
- Tutorial completion
- App data version for safe migrations

Use IndexedDB for saved game state and structured records. Small preferences may use local storage. Save after every successful placement and important setting change.

If saved data cannot be read, preserve settings where possible, start a safe new game, and show a plain-language recovery message.

## 10. First-Time Experience

The player should reach the board in two taps or fewer.

1. Show the home screen with Stack Classic active.
2. Briefly point out the **Colors** control: “Pick colors that feel like yours.”
3. On the first game, demonstrate dragging one piece with a lightweight overlay.
4. Explain row and column clearing only when the board is visible.
5. End the tutorial as soon as the player completes one valid placement.

The tutorial can be skipped and replayed from Settings.

## 11. Accessibility

- Meet WCAG 2.2 AA contrast targets for interface text and controls.
- Provide a high-contrast palette at launch.
- Use shape, outline, pattern, or icon changes alongside color signals.
- Maintain at least 44 × 44 CSS pixel touch targets for controls.
- Support keyboard navigation for menus and desktop board interaction.
- Provide visible focus indicators.
- Announce score changes and game-over state without flooding assistive technology.
- Respect reduced motion, sound, and haptic preferences.
- Test zoom and text scaling without hiding essential controls.

Drag-only interaction is an accessibility risk. A tap-based placement mode should be prioritized if usability testing shows that keyboard or assistive-touch players cannot complete the core task comfortably.

## 12. Technical Direction

### Suggested stack

- TypeScript
- React with Vite, or another lightweight component framework
- CSS custom properties for palette tokens
- Service worker generated and controlled through a maintained PWA build integration
- IndexedDB through a small typed persistence layer
- Static hosting on GitHub Pages

The gameplay engine should remain independent of the UI framework. It receives board state and a piece placement, then returns the next deterministic state. This makes scoring, collision, clearing, save recovery, and game-over rules easy to test.

### Core modules

| Module | Responsibility |
|---|---|
| Game engine | Placement validation, line clearing, scoring, combos, and game-over checks |
| Piece generator | Shape selection and sequence fairness rules |
| Game state | Current session state and actions |
| Persistence | Save, restore, version, and migrate local data |
| Palette system | Theme definitions, validation, selection, and CSS token application |
| PWA shell | Manifest, service worker, caching, installation, and updates |
| UI | Screens, board rendering, tray, sheets, settings, and feedback |
| Audio/haptics | Optional feedback with capability checks |

### GitHub setup

Recommended repository layout:

```text
stack/
  .github/workflows/
    deploy-pages.yml
    quality.yml
  public/
    icons/
    sounds/
    manifest.webmanifest
  src/
    game/
    palettes/
    persistence/
    pwa/
    ui/
  tests/
  README.md
  LICENSE
```

- Protect the default branch when collaboration begins.
- Run formatting, linting, type checks, and tests on pull requests.
- Build and deploy the production artifact through GitHub Actions.
- Publish GitHub Pages only after checks pass.
- Configure the app's base path for project-site hosting, or use a custom domain.
- Document local development, testing, palette creation, and deployment in the README.

No repository has been created or changed as part of this design document.

## 13. Testing and Acceptance Criteria

### Game rules

- Every legal piece placement is accepted and every overlapping or out-of-bounds placement is rejected.
- Completed rows and columns clear together after placement.
- Scores and combos follow the documented rules.
- Game over occurs only when no remaining tray piece has a valid position.
- Piece generation never creates an invalid piece definition.

### Persistence

- Refreshing or closing the PWA after any move restores the exact session.
- Palette and settings survive browser and device restarts.
- A data-version migration does not erase a valid current game.
- Corrupt save data produces a recoverable state rather than a blank or broken screen.

### Offline and installation

- After one successful online load, the game launches and plays in airplane mode.
- Every launch-critical asset is available offline.
- The app installs with the correct name, icon, colors, and standalone presentation.
- A new deployment updates safely without losing the active session.

### Mobile usability

- A player can begin a game, place pieces, change palettes, pause, resume, and restart at 320 CSS pixels wide.
- The dragged piece and placement preview remain visible above the player's finger.
- Browser scrolling does not interfere with dragging.
- Touch controls remain clear around device safe areas.

### Accessibility

- All menus and settings work with a keyboard.
- Interface contrast passes automated checks and manual review.
- Reduced-motion mode removes unnecessary movement.
- Important states remain understandable without color or sound.

## 14. Version 1 Release Scope

### Must ship

- Complete 8 × 8 endless puzzle loop
- Three-piece tray and balanced piece generator
- Placement preview, line clearing, scoring, combo, and game over
- Seven tested palettes with live switching
- Local save and best score
- Offline-ready installable PWA
- Responsive phone layout
- Settings for sound, haptics, and reduced motion
- First-time tutorial
- Automated game-engine and persistence tests
- GitHub Actions quality and GitHub Pages deployment workflows

### Release gate

Version 1 is ready when a new player can install Stack!, understand it without outside instructions, finish multiple sessions, change palettes during a session, close and resume the game, and play again in airplane mode without losing progress.

## 15. Success Measures

Initial product evaluation should focus on behavior available without collecting personal information:

- Players start a second game in the same visit.
- Players return on a later day.
- Players open the palette picker and change the default palette.
- Players complete sessions without input errors or layout failures.
- Installed users can reliably launch and resume offline.

For version 1, these can be evaluated through voluntary playtests and device test logs. Do not add third-party analytics until there is a clear measurement need, a privacy explanation, and offline-safe behavior.

## 16. Final Launch Decisions

- Scoring uses the deterministic formula defined in Section 5.
- Sound begins on.
- Every placed piece uses one palette color.
- The game supports portrait play; landscape shows a rotate-device message.
- Tap-to-place ships alongside drag-and-drop.
- Repository target: `Frankstop/Stack`.
- License: MIT.
- Public product name: **Stack!**. Repository and URL use `Stack` without punctuation.
