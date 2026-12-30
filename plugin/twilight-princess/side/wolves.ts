/*! Derived from zeldaret/tp (CC0-1.0): which wolf answers which howling stone, and the flags of both (d_a_npc_gwolf.cpp, d_a_npc_kn.cpp, d_a_obj_wind_stone.cpp) */
import type { Condition } from '@mabelguide/sdk';
import { eventSet } from '../save-flags.js';

/*
 * The six golden wolves a howling stone calls. The skills come in the game's own order, whichever wolf
 * is met: its teacher looks only at the last skill learned (d_a_npc_kn.cpp's isDelete). So a wolf's row
 * says no skill's name.
 */

export interface GoldenWolf {
    readonly id: string;
    /** its number on the disc: the last byte of the stone's object, and the second of the wolf's */
    readonly no: number;
    readonly stone: { readonly in: string; readonly where: string };
    readonly wolf: { readonly in: string; readonly where: string };
    /** the stone was howled at; the wolf was met */
    readonly howled: Condition;
    readonly met: Condition;
}

const wolf = (
    no: number,
    id: string,
    [howled, met]: readonly [number, number],
    stone: GoldenWolf['stone'],
    at: GoldenWolf['wolf'],
): GoldenWolf => ({ id, no, stone, wolf: at, howled: eventSet(howled), met: eventSet(met) });

export const WOLVES: readonly GoldenWolf[] = [
    wolf(2, 'trail', [0x3a80, 0x3c08],
        { in: 'Death Mountain Trail', where: 'among the steam jets on the trail' },
        { in: 'Ordon Spring', where: 'in the water of the spring' }),
    wolf(3, 'river', [0x3a40, 0x3c04],
        { in: "Upper Zora's River", where: 'above the hut that rents boats' },
        { in: 'Outside Castle Town, west', where: 'on the terrace by the town’s gate' }),
    wolf(4, 'woods', [0x3a20, 0x3c02],
        { in: 'Faron Woods', where: 'past the gap on the way to the Lost Woods' },
        { in: 'Outside Castle Town, south', where: 'beside the great stairs' }),
    wolf(5, 'lake', [0x3a10, 0x3c01],
        { in: 'Lake Hylia', where: 'up the ladder on the south cliff' },
        { in: 'Gerudo Desert', where: 'at the north end, before the way into the camp' }),
    wolf(6, 'snow', [0x3a08, 0x3d80],
        { in: 'Snowpeak', where: 'a little south of the cave in the snow' },
        { in: 'Kakariko Graveyard', where: 'among the graves' }),
    wolf(7, 'village', [0x3a04, 0x3d40],
        { in: 'Hidden Village', where: 'at the end of the street with the big Cucco' },
        { in: 'Castle Town', where: 'on the road north to the castle' }),
];
export const stonePinId = (w: GoldenWolf): string => `stone_${w.id}`;
export const wolfPinId = (w: GoldenWolf): string => `wolf_${w.id}`;
