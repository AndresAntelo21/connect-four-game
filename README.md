# Connect Four

## Overview

A browser game for two people sharing a device or one player against the CPU. Connect four discs horizontally, vertically or diagonally before your opponent does. Each turn lasts 30 seconds. Running out of time awards the round to the other player.

![Eight discs on the board. Yellow has three in column six and red can block on the next move.](docs/game.png)

## Links

- [Play on Vercel](https://connect-four-game-weld.vercel.app/)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/connect-four-game-6G8QVH923s)
- [Source code](https://github.com/AndresAntelo21/connect-four-game)

## How to play

- Choose **Play vs CPU** or **Play vs player**. Red starts the first round.
- Click or tap a column, or use **Tab** to focus it and **Enter** or **Space** to drop a disc.
- **Menu** pauses the clock. **Escape** or **Continue game** resumes play. **Quit game** returns focus to the first menu button.
- **Play again** keeps the scores and alternates the starting player. **Restart** clears the scores and lets red start again.

## Built with

- React and TypeScript for the interface and game state
- Tailwind CSS v4 for layout and design tokens, with CSS keyframes for disc drops and winning rings
- Vite for development and production builds
- Node.js test runner for game logic
- Frontend Mentor artwork and the Space Grotesk typeface

## Run locally

With Node.js 24 and npm installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `npm test` for the game tests, `npm run lint` for ESLint and `npm run build` to generate the production site in `dist/`. Run `npm run preview` to serve that build locally.

## What I learned

The last move is enough to check for a win. In [game.ts](src/game.ts), I store the 42 cells in row order. Moving one space vertically changes the index by seven, while the diagonals change it by six or eight. I scan both ways from the newest disc so a move that fills a gap can complete a line.

Separating the drop from the landing also made turn timing easier to test. The reducer records the falling disc and ignores extra moves. When the animation ends, [App.tsx](src/App.tsx) dispatches `land`. Only then does the reducer score the round or start the next turn.

## Challenges

**Row boundaries.** Indices 6 and 7 are consecutive in the array but sit at opposite edges of the board. Checking the column change at each step prevents false wins. The [regression tests](game.test.mjs) include a sequence that crosses this boundary.

**CPU decisions.** The CPU checks for a winning move before blocking an immediate threat. It then tries to avoid giving the opponent a winning space directly above its new disc. This makes it possible to beat the CPU by setting up two threats at once.

**Keyboard focus.** Removing an open dialog can leave focus on the document. I close the dialog before switching screens and focus the first menu button after React mounts it. To verify this, open the pause menu with the keyboard, choose **Quit game**, then press **Enter**. A CPU match should start without an extra Tab press.

## Continued development

- Add automated browser tests for keyboard focus after quitting, resuming and restarting.
- Explore a harder CPU difficulty that looks ahead for double threats.
- Test the live turn announcements with screen readers and tune how often the countdown is announced.
