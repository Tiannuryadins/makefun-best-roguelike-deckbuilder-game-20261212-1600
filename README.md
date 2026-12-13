# MOONPETAL: a roguelike deckbuilder — climb 12 floors of the Night Garden, grow Petals until they Bloom, bend your cards to the moon's phases, read every enemy's intent, and prune the Night Gardener to bring back the dawn

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Tiannuryadins/makefun-best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Tiannuryadins/makefun-best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder for the [Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600) bounty on make.fun. You are **Wren**, last gardener of the Night Garden. The dawn has been swallowed; climb 12 branching floors of thorns and moonlight, build your deck card by card, and defeat **the Night Gardener** at the top. Die, and the garden keeps you — run it back with a new seed.

## The systems (all visible in the screenshots)

- **🌸 Bloom** — the signature mechanic. Playing cards grows **Petals**; at 5 Petals a Bloom bursts: damage to *every* enemy, a heal, and +1 Energy, with a rain of petals and a harp arpeggio. Whole builds bend around it (Night Bloom, Thousand Petals, Blooming Heart, the Dawn Bell relic).
- **🌙 Moon phases** — the moon turns every turn: **New Moon** skills gain extra Block, **Crescent** you draw an extra card, **Full Moon** attacks hit harder, **Waning** every card grows a Petal. The dial above the arena always shows the phase and your Bloom meter.
- **⚔️ Enemy intents** — every enemy telegraphs its next move over its head (attack with exact numbers, defend, buff, debuff, summon), so every turn is a real decision: block the 13, punish the buff, race the summoner.
- **🗺️ A branching map of rooms** — 12 floors, your choice of path: battles, **elites** that drop relics, rests (heal *or* upgrade a card), a mole's night market (cards, relics, potions, card removal), strange events with real trade-offs, treasure stumps — and the boss, who summons help and raises his shears.
- **🂡 A real deckbuilder economy** — 30 cards (attacks, skills, powers, rares, even a Wilt curse) with upgraded (+) versions, draw/discard/exhaust piles you can inspect, card rewards after every battle (skip to stay lean), 12 relics with passive hooks, 6 potions, gold, and statuses that interact: Weak, Vulnerable, Frail, Poison, Thorns, Strength.
- **✨ Feel** — fanned hand that lifts on hover, click-to-target with a bouncing marker, floating damage numbers, screen shake, petal rain on Bloom, a WebAudio synth score (pad chords, card swishes, Bloom harp, victory/defeat stings), and hand-drawn inline-SVG characters — no image files, no libraries, no network.

## How to play

`node serve.ts`, then open http://localhost:8080. Click **Begin the Climb**, pick a glowing room, and fight: click a card to play it, then click an enemy to target it. You have 3 Energy per turn and draw 5 cards; **End Turn** when you're done.

Keyboard: **1–9** play a card, **←/→** choose target, **Enter** confirm, **E** end turn, **D** view your deck, **Esc** cancel. Potions are clicked in combat; relics and piles explain themselves on hover.

A full run is 12 floors, roughly 15–25 minutes. Win and dawn returns; lose and the run ends on the floor where you fell — either way you get a run summary and score, and **New Run** reshuffles the garden.

## Files

- `game/index.html` — the page and all styling.
- `game/src/main.js` — entry point; `game/src/game.js` — engine, map generation, combat, rendering, input and the staged screenshot scenes; `game/src/data.js` — every card, enemy, relic, potion, event and moon phase as data; `game/src/art.js` — hand-drawn inline-SVG characters; `game/src/audio.js` — WebAudio synth music and effects.
- `main.ts` — hands the game in (copies `game/` and `screenshots/`, writes `dossier.json` with the vendored `vendor/makefun-game.ts`).
- `serve.ts` — tiny static server for local play. `shots.json` — the four screenshot scenes (`?shot=combat|map|reward|boss`).
