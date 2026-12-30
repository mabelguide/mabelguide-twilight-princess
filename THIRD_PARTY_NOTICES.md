# Third-party notices

Parts of this repository may be derived from other projects' source code. Their licences require
the notices below to go with that code, including in the built plugin: the build copies this file
into it.

Code ported from an MIT, BSD or CC0 project gets a section here (the project, its URL, each
derived file by its path and what it follows, then the licence text in a fenced block), and each
derived file starts with `/*! Derived from <repo> (<licence>, <copyright>) */`.
`plugin/notices.test.ts` fails on a file with that header that isn't named here. GPL code, or code
with no licence, is never ported (`.claude/rules/data-licensing.md`).

## zeldaret/tp

https://github.com/zeldaret/tp (CC0 1.0 Universal), the decompilation of The Legend of Zelda: Twilight
Princess. Followed for struct layouts, file formats and what each value means:

- `plugin/twilight-princess/gamecube/builds.ts`, `plugin/twilight-princess/gamecube/source.ts`, `plugin/twilight-princess/sample.ts`: which globals hold the running game on the US disc, where they are and how they are laid out (`symbols.txt`, `d_com_inf_game.h`, `d_stage.h`, `f_op_actor.h`, `c_counter.h`).
- `tools/probes/tp-probe.cpp`: the names of the fields read, for the compiler to place.
- `plugin/twilight-princess/save-block.ts`, `plugin/twilight-princess/save-flags.ts`: the save's layout and its chests' bits (`d_save.h`, `d_save.cpp`).
- `plugin/twilight-princess/items.ts`, `plugin/twilight-princess/inventory.ts`, `plugin/twilight-princess/collection.ts`: the item numbers, their slots, and the bits the menus read (`d_item_data.h`, `d_item.cpp`, `d_save.cpp`, `d_menu_collect.cpp`, `d_menu_insect.cpp`, `d_menu_skill.cpp`, `d_menu_letter.cpp`, `d_menu_fishing.cpp`).
- `plugin/twilight-princess/story/step.ts`, `plugin/twilight-princess/story/ordon.ts`, `plugin/twilight-princess/story/eldin.ts`, `plugin/twilight-princess/story/lanayru.ts`, `plugin/twilight-princess/story/mirror.ts`, `plugin/twilight-princess/story/sky.ts`: which moment raises each story flag, item bit and room bit (`d_save_event_bit_labels.inc`, `d_msg_flow.cpp`, `d_com_inf_game.cpp`, and the actors that raise them).
- `plugin/twilight-princess/side/hearts.ts`, `plugin/twilight-princess/side/bugs.ts`, `plugin/twilight-princess/side/poes.ts`, `plugin/twilight-princess/side/wolves.ts`, `plugin/twilight-princess/side/missions.ts`, `plugin/twilight-princess/tools/side-pins.ts`: the bit or switch the game keeps for each Piece of Heart, Golden Bug, Poe, howling stone and golden wolf, how the disc's own list tells them apart (`d_a_demo_item.cpp`, `d_a_obj_life_container.cpp`, `d_a_tbox.cpp`, `d_a_obj_ari.cpp`, `d_a_e_hp.cpp`, `d_a_e_po.cpp`, `d_a_npc_gwolf.cpp`, `d_a_npc_kn.cpp`, `d_a_obj_wind_stone.cpp`), and the flags of who asks for them (`d_save_event_bit_labels.inc`, `d_msg_flow.cpp`).
- `plugin/twilight-princess/guide/controls.ts`, `plugin/twilight-princess/guide/item-guide.ts`, `plugin/twilight-princess/guide/how-it-works.ts`: what each button and each item does, and how the game keeps its tears, souls and clock (`d_a_alink.cpp` and its `.inc` files, `d_a_boomerang.cpp`, `d_menu_ring.cpp`, `d_menu_window.cpp`, `d_meter_map.cpp`, `d_camera.cpp`, `d_a_obj_drop.cpp`, `d_kankyo.cpp`).
- `plugin/twilight-princess/icons.ts`: the menus' texture names and a bottle's colours (`d_item_data.cpp`, `d_meter2_info.cpp`).
- `plugin/twilight-princess/state.ts`: what each field means, and which actor is the player.
- `plugin/twilight-princess/places.ts`: the title's scene (`d_com_inf_game.cpp`).
- `plugin/twilight-princess/tools/kcl.ts`: the collision's prisms and surfaces (`d_bg_w_kcol.cpp`, `d_bg_plc.h`, `d_bg_pc.h`).
- `plugin/twilight-princess/tools/own-map.ts`: the shapes of the game's own maps and where a room lies on them (`d_map_path.h`, `d_map_path_dmap.cpp`, `d_menu_fmap_map.cpp`).
- `plugin/twilight-princess/tools/chunks.ts`: the stage and room lists (`d_stage.h`), and floors by height (`d_map_path_dmap.cpp`).
- `plugin/twilight-princess/tools/maps.ts`: which floor a room's height is on.
- `plugin/twilight-princess/tools/pins.ts`: what a chest's, a door's and an exit's parameters mean.
- `plugin/twilight-princess/tools/assets.ts`: where a stage's files are.

## TwilitRealm/dusklight

https://github.com/TwilitRealm/dusklight (CC0 1.0 Universal), the PC port. Followed for where each release
keeps the game's state, and the places' names:

- `plugin/twilight-princess/dusklight/builds.ts`: the globals of each release's own symbol table, and struct offsets.
- `plugin/twilight-princess/dusklight/game-mode.ts`: the game mode and the modes that leave the items alone.
- `plugin/twilight-princess/dusklight/source.ts`: which globals hold the running game.
- `plugin/twilight-princess/collection.ts`: the story flags' numbers (`ImGuiEventFlags.hpp`).
- `plugin/twilight-princess/save-block.ts`: that the port keeps the console's save as it was.
- `plugin/twilight-princess/places.ts`: the stage files and rooms of each place (`map_loader_definitions.h`).

Its bundled mods carry no licence: nothing is taken from them.

## encounter/aurora

https://github.com/encounter/aurora (MIT, Copyright (c) 2022 Luke Street), the library Dusklight reads a pad through. Followed for which
of a PC pad's buttons is taken for which of the GameCube's:

- `plugin/twilight-princess/guide/how-it-works.ts`: Dusklight's buttons (`lib/dolphin/pad/pad.cpp`).

```
The MIT License

Copyright (c) 2022 Luke Street

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## zeldaret/tww

https://github.com/zeldaret/tww (CC0 1.0 Universal), the decompilation of The Wind Waker, by way of
mabelguide-gamecube, whose reader this is a copy of:

- `plugin/gamecube/rarc.ts`: the RARC archive layout (`JKRArchive.h`).
- `plugin/gamecube/bti.ts`: the texture header and formats (`JUTTexture.h`).

## The licence of zeldaret/tp, TwilitRealm/dusklight and zeldaret/tww

```
Creative Commons Legal Code

CC0 1.0 Universal

    CREATIVE COMMONS CORPORATION IS NOT A LAW FIRM AND DOES NOT PROVIDE
    LEGAL SERVICES. DISTRIBUTION OF THIS DOCUMENT DOES NOT CREATE AN
    ATTORNEY-CLIENT RELATIONSHIP. CREATIVE COMMONS PROVIDES THIS
    INFORMATION ON AN "AS-IS" BASIS. CREATIVE COMMONS MAKES NO WARRANTIES
    REGARDING THE USE OF THIS DOCUMENT OR THE INFORMATION OR WORKS
    PROVIDED HEREUNDER, AND DISCLAIMS LIABILITY FOR DAMAGES RESULTING FROM
    THE USE OF THIS DOCUMENT OR THE INFORMATION OR WORKS PROVIDED
    HEREUNDER.

Statement of Purpose

The laws of most jurisdictions throughout the world automatically confer
exclusive Copyright and Related Rights (defined below) upon the creator
and subsequent owner(s) (each and all, an "owner") of an original work of
authorship and/or a database (each, a "Work").

Certain owners wish to permanently relinquish those rights to a Work for
the purpose of contributing to a commons of creative, cultural and
scientific works ("Commons") that the public can reliably and without fear
of later claims of infringement build upon, modify, incorporate in other
works, reuse and redistribute as freely as possible in any form whatsoever
and for any purposes, including without limitation commercial purposes.
These owners may contribute to the Commons to promote the ideal of a free
culture and the further production of creative, cultural and scientific
works, or to gain reputation or greater distribution for their Work in
part through the use and efforts of others.

For these and/or other purposes and motivations, and without any
expectation of additional consideration or compensation, the person
associating CC0 with a Work (the "Affirmer"), to the extent that he or she
is an owner of Copyright and Related Rights in the Work, voluntarily
elects to apply CC0 to the Work and publicly distribute the Work under its
terms, with knowledge of his or her Copyright and Related Rights in the
Work and the meaning and intended legal effect of CC0 on those rights.

1. Copyright and Related Rights. A Work made available under CC0 may be
protected by copyright and related or neighboring rights ("Copyright and
Related Rights"). Copyright and Related Rights include, but are not
limited to, the following:

  i. the right to reproduce, adapt, distribute, perform, display,
     communicate, and translate a Work;
 ii. moral rights retained by the original author(s) and/or performer(s);
iii. publicity and privacy rights pertaining to a person's image or
     likeness depicted in a Work;
 iv. rights protecting against unfair competition in regards to a Work,
     subject to the limitations in paragraph 4(a), below;
  v. rights protecting the extraction, dissemination, use and reuse of data
     in a Work;
 vi. database rights (such as those arising under Directive 96/9/EC of the
     European Parliament and of the Council of 11 March 1996 on the legal
     protection of databases, and under any national implementation
     thereof, including any amended or successor version of such
     directive); and
vii. other similar, equivalent or corresponding rights throughout the
     world based on applicable law or treaty, and any national
     implementations thereof.

2. Waiver. To the greatest extent permitted by, but not in contravention
of, applicable law, Affirmer hereby overtly, fully, permanently,
irrevocably and unconditionally waives, abandons, and surrenders all of
Affirmer's Copyright and Related Rights and associated claims and causes
of action, whether now known or unknown (including existing as well as
future claims and causes of action), in the Work (i) in all territories
worldwide, (ii) for the maximum duration provided by applicable law or
treaty (including future time extensions), (iii) in any current or future
medium and for any number of copies, and (iv) for any purpose whatsoever,
including without limitation commercial, advertising or promotional
purposes (the "Waiver"). Affirmer makes the Waiver for the benefit of each
member of the public at large and to the detriment of Affirmer's heirs and
successors, fully intending that such Waiver shall not be subject to
revocation, rescission, cancellation, termination, or any other legal or
equitable action to disrupt the quiet enjoyment of the Work by the public
as contemplated by Affirmer's express Statement of Purpose.

3. Public License Fallback. Should any part of the Waiver for any reason
be judged legally invalid or ineffective under applicable law, then the
Waiver shall be preserved to the maximum extent permitted taking into
account Affirmer's express Statement of Purpose. In addition, to the
extent the Waiver is so judged Affirmer hereby grants to each affected
person a royalty-free, non transferable, non sublicensable, non exclusive,
irrevocable and unconditional license to exercise Affirmer's Copyright and
Related Rights in the Work (i) in all territories worldwide, (ii) for the
maximum duration provided by applicable law or treaty (including future
time extensions), (iii) in any current or future medium and for any number
of copies, and (iv) for any purpose whatsoever, including without
limitation commercial, advertising or promotional purposes (the
"License"). The License shall be deemed effective as of the date CC0 was
applied by Affirmer to the Work. Should any part of the License for any
reason be judged legally invalid or ineffective under applicable law, such
partial invalidity or ineffectiveness shall not invalidate the remainder
of the License, and in such case Affirmer hereby affirms that he or she
will not (i) exercise any of his or her remaining Copyright and Related
Rights in the Work or (ii) assert any associated claims and causes of
action with respect to the Work, in either case contrary to Affirmer's
express Statement of Purpose.

4. Limitations and Disclaimers.

 a. No trademark or patent rights held by Affirmer are waived, abandoned,
    surrendered, licensed or otherwise affected by this document.
 b. Affirmer offers the Work as-is and makes no representations or
    warranties of any kind concerning the Work, express, implied,
    statutory or otherwise, including without limitation warranties of
    title, merchantability, fitness for a particular purpose, non
    infringement, or the absence of latent or other defects, accuracy, or
    the present or absence of errors, whether or not discoverable, all to
    the greatest extent permissible under applicable law.
 c. Affirmer disclaims responsibility for clearing rights of other persons
    that may apply to the Work or any use thereof, including without
    limitation any person's Copyright and Related Rights in the Work.
    Further, Affirmer disclaims responsibility for obtaining any necessary
    consents, permissions or other rights required for any use of the
    Work.
 d. Affirmer understands and acknowledges that Creative Commons is not a
    party to this document and has no duty or obligation with respect to
    this CC0 or use of the Work.
```
