# mabelguide-twilight-princess

[![CI](https://github.com/mabelguide/mabelguide-twilight-princess/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/mabelguide/mabelguide-twilight-princess/actions/workflows/ci.yml?query=branch%3Amain) [![Release](https://github.com/mabelguide/mabelguide-twilight-princess/actions/workflows/release.yml/badge.svg)](https://github.com/mabelguide/mabelguide-twilight-princess/actions/workflows/release.yml) [![Audit](https://github.com/mabelguide/mabelguide-twilight-princess/actions/workflows/audit.yml/badge.svg?branch=main)](https://github.com/mabelguide/mabelguide-twilight-princess/actions/workflows/audit.yml?query=branch%3Amain)
A [Mabel](https://www.npmjs.com/package/@gameslate/sdk) plugin for The Legend of Zelda: Twilight Princess.

```bash
yarn install     # `init` made this a git repository with its files staged and the hook on;
                 # in a fresh clone, install points git at .githooks: a commit runs the check
yarn run check   # typecheck, lint caps, tests (in the core's own sandbox), build, validate, support,
                 # once the machine is quiet: no other Mabel check running, load below 16
yarn check-and-commit -m "feat(game): what changed" <path>...   # the check, then a commit of only those paths
yarn audit:deps  # known advisories and licences of every locked package (needs the network; CI runs it)
```

`plugin/twilight-princess/` knows the game: its save, places, state and maps. `dusklight/` in it knows only the
PC port (where each release keeps things), so that an emulator's reader can sit beside it.
`plugin/gamecube/` reads a GameCube disc and its archives. What it promises is in `docs/specs/tp.md`.
Agents start at `AGENTS.md`: the skills in
`.claude/skills/` are the how-to, `.claude/rules/` the rules they cite, and `.claude/commands/review.md`
the review every release gets.

## Support matrix

What each game gets, from its `plugin/<game>/README.md` (or `plugin/README.md` in a plugin of one
game). `yarn support` checks every one against the built code and fails when this table is out of
date; `yarn gameslate-plugin support plugin --built dist/twilight-princess --write` rewrites it.

<!-- gameslate:support-table:start -->

| Game | Builds | Map & Layers | Camera | Live on Map | Pins & Wayfind | Inventory & Missions | Ref & AI |
|---|---|---|---|---|---|---|---|
| [The Legend of Zelda: Twilight Princess](plugin/README.md) | `aad0366a…` (live route), `a1329429…` (live route), `89decd93…` (unit), `GZ2E01.00` (shared saves) | 2D surfaces · multi-floor | pan/zoom | player (heading+room) | exits, items, objectives, POIs, auto-hide, notes | items (full)+gear+game icons; missions (main+side+collectibles) | ref (5) |

<!-- gameslate:support-table:end -->

## Themes

Each game's look comes from four seed colours sampled from its own screens (`themeFromSeeds` in
`@gameslate/sdk`). `plugin/theme.test.ts` holds every game's text to 4.5:1, its base dark, its
accent out of the done green, and every two games apart.

## Maps and assets from the player's files

Nothing derived from a game is committed: maps, icons and text are built on the player's PC by
`plugin/assets.ts`, from their own files, when they press Build in Mabel's settings (the cog).
What may be committed is in `.claude/rules/data-licensing.md`. Code ported from another project
is named in `THIRD_PARTY_NOTICES.md`.

## Tests against your own files

Tests that need a game's files (a ROM, an executable, snapshots) run only when their variable is
set, and the normal check skips them. `.env.local.example` lists every variable the repo reads:
copy it to `.env.local` (git-ignored) and fill in your paths.

## Verify routes

`verify/` holds routes that run the game to a known moment and check what Mabel reports
(`gameslate-plugin verify verify/<route>.json`); `verify/README.md` describes the files.

## Release

Bump the version in `package.json` and `plugin/manifest.json`, then push a `vX.Y.Z` tag. The release
workflow runs the whole check, then uploads `twilight-princess-X.Y.Z.zip`, its `.sha256` and `manifest.json`.
Players add the plugin in Mabel's settings (the cog, "Add plugin") with
`https://github.com/mabelguide/mabelguide-twilight-princess/releases/latest/download/manifest.json`, and GameSlate
checks that URL for updates.

## Disclaimer

Mabel is an unofficial, free, open source project. It is not made, endorsed or sponsored by, or
affiliated with, any game's publisher or developer, or any console maker. Game and console names
are trademarks of their owners and are used only to say what Mabel works with. This repository
contains no games, ROMs, or artwork or audio copied from them: maps and pictures are built on your
own PC from your own copy of the game.

If you hold rights in something you think this repository contains, please
[open an issue](https://github.com/mabelguide/mabelguide-twilight-princess/issues/new) saying what and where, and
it will be looked at promptly.
