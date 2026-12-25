# HARVESTVALE — every harvest builds the village: 12 districts, 96 landmarks, 288 tasks

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/junod1908/harvestvale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/junod1908/harvestvale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Plant in the morning, sell at the market by dusk, and watch the coins become cottages, workshops, and festival lights across the valley.

Turn an inherited wheat patch into a village by hauling each harvest to buyers across the valley and investing the proceeds back home.

Open **game/index.html** in a modern desktop browser. Everything runs locally, including the vector art and Web Audio score. There are no dependencies, downloads or build steps.

### First harvest

Press **Enter**, then **E** to reap wheat. Press **T**, then **E** to sell to Honeyford from home. Press **B**, then **Enter** to raise the Red Barn. Use the barn again to buy livestock. Stand near the roaming animals to collect and feed them. Walk south from the ripe wheat to buy additional fields.

### Controls

| Input | Action |
| --- | --- |
| WASD or arrows, Shift | Move, sprint |
| E or click the scene | Perform the displayed action, including planting, watering, harvesting, delivering and talking |
| Q, I | Cycle seed, inspect cargo or select a seed |
| B | Build or use a facility. Hire and collect at the bunkhouse, make cheese at the dairy or preserves in the jam kitchen |
| T | Compare prices. Select an unloaded good to track the best buyer. Sell a row with Enter or everything with E within trading range |
| F | Enter a nearby market or mill |
| M, R | Navigate by selecting an atlas landmark, or mark home |
| J | Pin an order. Deliver with E at the requested stall. Sell for festival orders by the listed day |
| 1, 2, 3, 4 | Buy or mount tractor, horse cart, caravan wagon or river boat. Press again to dismount. Boats launch and land near shore |
| Tab | Cycle owned vehicles and foot, subject to cargo and shore limits |
| Arrows, Enter, Esc | Navigate menus, confirm, close. Left and right turn pages |
| N | Sleep until the next day, including upkeep |
| H, Esc or P | Help, pause and motion settings |
| V, − / + | Mute, adjust master volume |

### A year in the valley

A year lasts 12 days of 150 active seconds each, three per season. Menus pause the clock. Rain waters crops and frost slows growth. Each new day costs 5 gold plus 4 per worker. Net worth counts cash and purchased capital. Reach **3,500 gold in net worth with eight buildings** before the lease expires. The charter choice determines the ending. Missing the deadline ends the run, with a bankruptcy result for nonpositive cash. Enter restarts from the result screen.

The seeded 9,600 × 5,400 world has 12 districts, 96 named landmarks, 120 road links, six markets and 36 villagers. There are 48 each of planting, harvesting, delivery, trade, construction and festival orders. Production includes 12 crops, eight animal types and 16 buildings. Travel on foot or with four vehicles. Five business tiers lead to three endings.

### Implementation and verification

The game uses a perspective Canvas 2D ground plane, layered scenery and depth-sorted sprites. Buildings and trees are passable scenery. Riverbanks restrict travel. Market and mill interiors are staged interaction screens. Progress lives in the current tab and resets on reload.

All artwork is original procedural drawing code. The title panorama and portrait live in cover.js, reusable sprites in art.js and terrain in render-world.js. `audio.js` synthesizes every instrument, sound effect and ambience layer on the first gesture.

Run `node tests/vale.cjs` from the repository root. The test checks counts, graph connectivity, price variation, starting affordability and tier progression. Inspect `window.__game` in the browser console. Load the page with `#shot=cover`, `#shot=map`, `#shot=vehicle` or `#shot=market` for the 1280 × 720 compositions. Vehicle and market use staged farms. The atlas preview pins a festival order.
