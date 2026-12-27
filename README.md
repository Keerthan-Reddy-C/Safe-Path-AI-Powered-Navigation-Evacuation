# SafePath – AI-Powered Navigation & Evacuation

SafePath is a browser-based evacuation game that demonstrates A* pathfinding on a randomized grid. Guide the player to the green exit before time runs out while avoiding walls and managing yellow barriers.

## Play online

**[Play SafePath on Vercel](https://safepath-ai-navigation.vercel.app)**

## How to play

| Control | Action |
| --- | --- |
| Arrow keys or WASD | Move the player |
| P | Show or hide the suggested route |
| R | Restart with a new map |
| Escape | End the current round |
| On-screen arrows | Move using touch or mouse |

Each round lasts 30 seconds. Walls block movement. Entering a yellow barrier pauses movement for three seconds. The cyan dots show the suggested route to the exit.

## Pathfinding

The game uses A* search with a Manhattan distance heuristic. It scores cells using `f(n) = g(n) + h(n)`, where `g(n)` is the distance travelled and `h(n)` estimates the distance to the exit. The route is recalculated after each move.

Maps contain a 12 × 12 grid, 35 walls and five yellow barriers. Wall placement keeps the exit reachable. The suggested shortest route avoids walls, but may cross a barrier and incur its time penalty.

## Run locally

The game uses plain HTML, CSS and JavaScript. No package installation or build step is required.

From the repository root, run

```bash
python -m http.server 8000 --directory public
```

Open [http://localhost:8000](http://localhost:8000).

## Project structure

```text
public/
  index.html     Game layout and controls
  game.js        Game state, input, timer and A* search
  theme.css      Dashboard and board styling
  portable.css   Browser button and layout styles
vercel.json      Vercel deployment configuration
```

## Deploy on Vercel

Import this repository into Vercel and deploy from the `main` branch. The included `vercel.json` selects `public` as the output directory. No environment variables or build command are needed.
