# twice-upon-a-scene

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/giewijaya/twice-upon-a-scene/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/giewijaya/twice-upon-a-scene/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Twice Upon a Scene** — a spot-the-difference storybook. Five picture plates
(a brassbound station at dawn, an oasis at dusk, a firefly mushroom village,
kite-festival rooftops, and a clockwork observatory) are each painted twice by
code, with 45 small lies hidden between the twins: a clock telling another
time, a planet that lost its ring, a cat that slipped away.

Click either plate to ring a difference — both twins are marked, and the
counter shows how many still hide. Wrong clicks cost five seconds, hints
glimmer on both plates for 150 points, and combos pay more with every find in
a row. Fully keyboard-playable: arrows move a mirrored cursor across both
plates, Enter marks, and holding Shift raises a magnifier. Every picture is
procedural canvas art and every sound is synthesized with WebAudio — no image
or audio files, no network, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand it in (writes `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
