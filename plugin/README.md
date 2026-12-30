# The Legend of Zelda: Twilight Princess

<!-- gameslate:game-support:start -->

| Game | Builds | Map & Layers | Camera | Live on Map | Pins & Wayfind | Inventory & Missions | Ref & AI |
|---|---|---|---|---|---|---|---|
| [Twilight Princess](README.md) | `aad0366a…` (live route), `a1329429…` (live route), `89decd93…` (unit), `GZ2E01.00` (shared saves) | 2D surfaces · multi-floor | pan/zoom | player (heading+room) | exits, items, objectives, POIs, auto-hide, notes | items (full)+gear+game icons; missions (main+side+collectibles) | ref (5) |

**2.5 stars: 53%**

Map 14 of 32, Items 7 of 9, Missions 6 of 8, Manual 8 of 14, Chat 0 of 3

<!-- gameslate:game-support:end -->

## Builds & Asset Extraction

The PC port Dusklight is read natively: 2.0.4 and 2.0.3 on Linux, and 2.0.4 on Windows. Each build is
known by the id in its program, and its addresses come from its own symbol table
(`plugin/twilight-princess/dusklight/builds.ts`). **The Windows build is built, not seen running:** its table is
checked against its own debug file only. Any other release is refused, never guessed at.
How a new release is taken in: `docs/dusklight-releases.md`.

The US GameCube disc is read in RetroArch's Dolphin core, known by its id and its whole image's
sha1 `d7b6e448de115bd2876d51262d300a1348122949`, from `gameslate drive sha1` on the PC, 2026-12-30:
a compressed or patched copy isn't read. Its addresses are the decompilation's symbol file's,
for the very program on that disc: the disc's own `main.dol`, taken out by its header (offset at 0x420, length from its sections)
and hashed with Python's `hashlib` on 2026-12-30, is `4997d93b9692620c40e90374a0f1dbf0e4889395`, the sha1 zeldaret/tp's
`config/GZ2E01/build.sha1` gives its `framework.dol` (commit `36575911`). Its fields are where the console's own compiler target puts them
(`tools/probes/tp-probe.mjs`, `plugin/twilight-princess/gamecube/builds.ts`). Everything past that is shared with the port.
**`GZ2E01.00` can freeze in play, and it isn't the app:** RetroArch's Dolphin core built before 2026-10-23 stops this game by itself
(Limitations, below).

The maps are built from the player's own US GameCube disc image (a plain `.iso`, the one Dusklight plays
from): 99 places, in a minute or two, and the pictures of the items, bugs and fish.

Decomp search (2026-12-29): zeldaret/tp (CC0) is the game's decompilation, and TwilitRealm/dusklight (CC0) the
port's source, built on it. Both are followed for layouts and meanings; the port's bundled mods carry no licence
and nothing is taken from them.

## Map

Every place has a map of the ground Link can stand on, shaded by height, with water and lava. A
dungeon has one for each of the game's own floors. Castle Town, Ordon Village, Zora's Domain, Bulblin
Camp, Snowpeak and the Cave of Ordeals have one for each part the game loads by itself.

Link is on it with the way he faces. Chests are marked and tick once opened. Doors are marked, a boss's
apart, and each way out is named by the place it leads to: a tap opens that place's map.

In a game known to be the original, the Map also marks what the lists below are of, where the player's disc puts it: loose
Pieces of Heart and who gives one, Golden Bugs, Poes (once Link can turn wolf at will), howling stones, and
the golden wolf each calls once it is howled at. Next's mark fits what stands there: a person, a fight or a thing.

## Vitals, Inventory, Missions & Reference

All of it is read from the save. It was compared on 2026-12-29 with the game's own item ring, Collection screen and
lists, on Dusklight 2.0.4 for Linux, from four shared saves: a new game, Lakebed Temple and two in Hyrule Castle.

| What | What says so in the save | Seen on the real game |
|---|---|---|
| Hearts, rupees | their counts | yes, and rupees going up at a chest |
| Pieces of Heart toward the next container | what the hearts' maximum has over whole containers | yes |
| Items, bottles and bomb bags with what is in them | the slot each is kept in | yes, but for the story's letters and keepsakes and bomblings |
| Arrows, slingshot seeds, bombs, lantern oil | their counts | yes; the oil as a share, against its bar |
| Swords, shields, clothes, Giant Bomb Bag | the "got it" bit of each | yes, all but the wooden sword and shield and the Giant Bomb Bag |
| Shadow Crystal | a story flag | no: the game has no picture of it to compare |
| Wallet, quiver | the wallet's size, the most arrows | yes, the smallest and the largest |
| Fused Shadows, Mirror Shards | a bit for each piece | that there are some; not how many |
| Golden bugs (24), and those given to Agitha | the bug's "got it" bit; a story flag each | yes, all 24 with each one given, and none |
| Hidden skills (7) | a story flag each | yes, all 7 and none |
| Letters (15) | the letter's own bit | yes, 14, each by its sender |
| Fish (6 kinds, how many of each) | a count each | yes, one kind, twice |
| Poe souls (60) | their count; which ones, by the switch each raises in its place | the count: 60, 12 and 0; not a row ticking |
| Pieces of Heart (45) | a bit each, among the story's flags | the list, 17 of 45; not a row ticking |
| A dungeon's small keys, map, compass and big key | the running stage's own copy | a small key and the big key; not a map or a compass |

Pieces of Heart, Poe souls, Golden Bugs and Hidden Skills are lists: each row says its place, where to look, what it
takes and, for a Poe the disc marks so, that it waits for night. A place's rows are held back until the story first goes there.
In a shuffled game, or one that can't be told, they tick what is found and name no place. None of the four is known
to be lost for good: neither guide we checked against names one, and what has to wait says for what. The Hidden Skills
come in one order, whichever golden wolf is met first, so no row ties a skill to a stone.

Checked on 2026-12-30 against 87 shared practice saves, read as files: the pieces ticked fit the hearts' maximum in every
one, and the Poes ticked are the save's own count in 85. The other two hold one soul more than the Poes beaten. Fused Shadows and Mirror Shards aren't named until the first is
held.

### Manual

Five pages, in our own words: Controls (the GameCube's pad, a set of buttons for each thing Link may be doing, and where
Dusklight puts them on a PC's pad), Items (what each thing you hold does), Enemies and Bosses (how to beat each), and
How it works. An enemy's name shows once Link has been in a room that holds it, a boss's once he has walked in on it, and
a hidden skill once it is learned. What a tool, a hidden skill or the wolf adds to a tip shows once Link has it; before that
the tip gives what works with a sword and a shield. A page with nothing to tell yet is left out. The facts are the game's own code's; only
Controls has been opened beside the real game, and no tip has been tried in a fight. There are no pictures of enemies, no list of who is who and no story so
far. Dusklight's own extra buttons, and keys the player sets there, aren't read.

### Missions

The main story in our own words, from the first day to the last fights. A chapter
is held back until the one before it is over, and a boss's name until Link is in its room. A step ticks by its own
moment in the save (a story flag, an item once got, a room walked into, a chest, a big key, a boss's fall) or by a
later one that can't come before it, so a missed moment doesn't hold Next back. In a shuffled game, or one that
can't be told, the app holds the steps and their marks back.

Most steps end at a spot on the Map, found on the player's disc: the person to talk to, the chest, the way out
or the boss's door. It is marked while the step is Next.

Checked on 2026-12-30 against 87 shared practice saves from the whole game (read as files, not in the game):
in 63 every step before Next is ticked and none after it. The other 24 did a later part of the story first, as a speedrun does;
there Next is the first part left open. 15 steps are in none of the 87 by their own moment, only closed by a later one:
the wooden sword, the sword lesson, lending the sword, the gate key, Gor Ebizo's key shard, following Ilia, Lakebed's
big key, the pumpkin, the cheese, and the six letters of the Sky Book. In all 24 saves past Ilia's charm she has it, so a
story that goes on without it is in none of them.
No save sits between the two phantom fights in the Palace of Twilight, so which mark is which win is the
decompilation's word: the saves have neither or both.

Seen on the real game (Dusklight 2.0.4, Linux) on 2026-12-29, from four shared saves: the chapters, their ticks and needs,
and Next marked on the Map of Bulblin Camp.

### Side Quests

Jovani's souls and Agitha's bugs, the six golden wolves (howl at the stone, then meet the wolf), and the seven people who
pay with a Piece of Heart. What is left comes first; a finished one stands last and says what it gave. They are held back
as the lists are, and aren't there at all in a game not known to be the original. Seen on the real game
(Dusklight 2.0.4, Linux) on 2026-12-29 from one shared save, with the lists, a Poe's pin and Next's key in Bulblin Camp.
**Nothing was found, given or beaten in that run,** so no row or quest was seen to tick, and no wolf's or bug's pin.

## Limitations

- **Not shown:** pictures of the Shadow Crystal, the Fused Shadows and the Mirror Shards. The game draws them as models and
  the disc has no flat picture of them, so each is a tile with its name.
- **Not shown:** what a chest holds, but for the one Next sends to. A randomizer moves the items, and the app can't yet hold that back only then.
- **Not shown:** in Missions, which of the last fights is over: the game saves nothing of them.
- **Not shown:** in Side Quests, the STAR tent, Iza's boat rides, the Rollgoal boards and the shop fund for the Magic Armor.
- **Not shown:** on the Map, whether a Poe is out now: most wait for night. Nor enemies, people who aren't Next or don't give a heart, and the holes in the ground that lead to a grotto.
- **Not shown:** on Items, the bait or lure on the fishing rod, how many larvae a bottle holds, a fish's record size, key
  shards and the light spirits' vessels.
- **Not shown:** doors that are locked, and a way out that isn't open yet, as such: both look like any other.
- **Not shown:** how many rupees the wallet holds: a setting of the port changes it, and that isn't read.
- **Not shown:** a 5F in Hyrule Castle. What the game's own map keeps there is the throne room, which the app has as
  a place of its own, through the way out marked on 4F.
- **Can be wrong:** Castle Town shows the streets the game's own map shows. The last steps out of a street, the
  steps down by Telma's Bar and a ledge in the East part aren't on it, so Link stands off the ground there.
- **Can be wrong:** the boss's room of Snowpeak Ruins shows only its doorway: the arena's ice isn't in the ground file.
- **Can be wrong:** Missions, for whoever skips a part of the story by a trick: Next goes back to the first part left open, and what was done past it is ticked once that part is over.
- **Can be wrong:** Poe Souls, for whoever gets two souls of one Poe by a trick: the count is one over the rows ticked.
- **Can be wrong:** Link below a room's lowest floor in a dungeon (at the bottom of a pit) may show on its highest.
- **Not supported:** playing the US disc on a RetroArch Dolphin core built before 2026-10-23. It freezes: the picture stops, on the PC we
  tried within two minutes, and the game has to be started again. It isn't the app: it does so with the app off, and Wind Waker does it
  too. The core's makers fixed the cause on 2026-10-23, so update the core first. We haven't played on a newer one yet. The PC
  port isn't touched by this.
- **Not supported:** the Wii game, discs other than the US GameCube one (to play or for the maps), and any Dusklight release not listed above.
- **Not supported:** the disc in Dolphin by itself: the app reads the console's memory from RetroArch's Dolphin core only.

## Verification

- The numbers of `dusklight/builds.ts` are held to the tools' own output by a test, for each of the port's three builds.
- The US disc's table is held to the probe's saved output by a test, and a made-up game gives the same state on the disc as on the port.
- 2026-12-30, the US disc in RetroArch's Dolphin, headless, this plugin in the app, from two shared saves (`verify/disc-log1.steps`,
  `verify/disc-log2.steps`): Snowpeak Ruins and Kakariko Village. Place, hearts, rupees, arrows or bombs, and Link's spot and heading on a walk
  agreed with the game's screen; three hits of an enemy each took their quarter heart. The title, the file select and the TV
  settings read as the title. In Kakariko the emulator froze after the first walk, with no graphics error in the PC's log;
  that is the core's own fault, below.
- Those saves are zsrtp/tpgz's practice files (`res/save_files/hundo/` on GitHub, taken 2026-12-29), put on a memory card
  as they are: `spr_bk.bin` (sha1 `161251be0023b07835205e39178e87c9635fcbb2`) and `post_gm.bin`
  (sha1 `2cedb7c650ff3c097d46bc4c40638d66326cdeb7`).
- 2026-12-30, the same way, two more runs (`verify/disc-chest.steps`, `verify/disc-items.steps`). In Hyrule Castle a chest was
  opened: the 10 rupees came in and its pin turned to a tick as the lid went up. There and in Snowpeak Ruins, Items agreed with the
  item ring and the Collection screen (arrows, bombs, seeds, wallet, Poe souls, the Big Key), the Map's floor with the game's own
  map, the place with the name on the screen, and Next with the place in the story. The castle's save is `hc_tower.bin` of
  the same set
  (sha1 `6dc03eded46a5c3362c1b864b733ceba79afb9da` as published), with its start moved to another room of the castle by hand.
- 2026-12-30, two more (`verify/disc-door.steps`, `verify/disc-name.steps`). In Hyrule Castle Link opened a door and walked
  through: the room and Link's place changed together as the doorway was passed, with no reading of one room's place in the
  other, and the Map showed Link in the hall the game's own map marks. A hit there took its heart. In Kakariko the name on
  the screen, the game's map, the item ring and the Collection screen agreed with the app.
- That core freezes, and the app plays no part: on the PC's own settings 8 of 8 runs froze with nothing of ours reading the
  game, between 3 seconds and a minute and a half in, and 2 of 3 with the app. The core's processor thread waits, paused,
  for a graphics loop that missed its request to stop; libretro/dolphin fixed that on 2026-10-23 (commit `d3ca3028d5`), and
  the core tried was built in 2024. Wind Waker froze the same way. Held to one processor core, with its CPU thread on the
  "batch" policy, the emulator ran 9 times without a freeze: five of three minutes without the app, four of about two with it.
- Not seen on the disc: a run longer than about three minutes, a core with the fix, Link as a wolf, a randomizer's game, the way from one
  stage to another in play, and a row of a list, a quest or a story step ticking as it is done (a chest's pin is all that was).
- 2026-12-29, Linux 2.0.4 and 2.0.3, headless, by recipes written before the run: Link's place and heading,
  stage and room, hearts, rupees and the chests' bits agreed with the game's screen in Hyrule Castle, City in the
  Sky and an arena of Arbiter's Grounds. That run read them with a probe, not with this plugin.
- Not seen: the Windows build running, Link as a wolf, a door between two rooms in Dusklight, a randomizer's game, 2.0.3 with this pack, and most places in play.
