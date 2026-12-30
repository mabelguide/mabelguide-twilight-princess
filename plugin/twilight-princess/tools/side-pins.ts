/*! Derived from zeldaret/tp (CC0-1.0): a loose piece's number (d_a_obj_life_container.cpp), a Poe's switch (d_a_e_hp.cpp, d_a_e_po.cpp), an insect's sex (d_a_obj_ari.cpp), and a howling stone's and a golden wolf's number (d_a_obj_wind_stone.cpp, d_a_npc_gwolf.cpp) */
import type { Condition, MapLandmark } from '@mabelguide/sdk';
import { eventSet, itemGot } from '../save-flags.js';
import { EVENTS } from '../items.js';
import { BUGS } from '../collection.js';
import { PIN_CATEGORIES } from '../pin-categories.js';
import type { Place } from '../places.js';
import { BUG_SPOTS, bugPinId, FEMALE } from '../side/bugs.js';
import { HEARTS, heartGot, heartPinId, isHeartOpen, type Heart } from '../side/hearts.js';
import { POES, poeGot, poePinId } from '../side/poes.js';
import { NOT_VANILLA } from '../side/row.js';
import { stonePinId, wolfPinId, WOLVES } from '../side/wolves.js';
import type { PlacedActor } from './chunks.js';
import { findPlaced } from './goal-pins.js';

/*
 * The pins of what Side Quests and Items list, found on the player's disc: loose Pieces of Heart and
 * who gives one, the Golden Bugs, the Poes, the howling stones and the wolves they call. None is
 * drawn unless the game is the original: shuffled, it would say what isn't so.
 */

export interface SideRoom {
    readonly place: Place;
    readonly room: number;
    readonly saveTable: number;
}

const LOOSE_HEART = 'htPiece';
/* a loose thing's number: under this they are the dungeon's own, lost as Link leaves */
const SAVED_FROM = 0x80;
const POE_NAMES: ReadonlySet<string> = new Set(['E_hp', 'E_po']);
const STONE = 'WdStone';
/* the stone's number: the tune it teaches, the first of them this */
const FIRST_TUNE = 0xd8;
const WOLF = 'GWolf';
/* the first wolf stands in the story's way, and no stone calls it */
const FIRST_CALLED = 2;

const tenth = (n: number): number => Math.round(n * 10) / 10;
const byteOf = (a: PlacedActor, n: 0 | 1 | 2 | 3): number => (a.params >>> (n * 8)) & 0xff;

interface Mark {
    readonly id: string;
    readonly label: string;
    readonly category: string;
    readonly collectedBy: Condition;
    /** not there yet while this doesn't hold */
    readonly since?: Condition | undefined;
}

const pinOf = (a: PlacedActor, { since, ...mark }: Mark): MapLandmark => ({
    ...mark,
    world: [tenth(a.x), tenth(a.y), tenth(a.z)],
    kind: 'poi',
    hiddenWhen: since ? { any: [NOT_VANILLA, { not: since }] } : NOT_VANILLA,
});

const heartMark = (h: Heart, label: string): Mark => ({
    id: heartPinId(h),
    label,
    category: PIN_CATEGORIES.hearts,
    collectedBy: heartGot(h),
    since: isHeartOpen(h),
});

function heartMarkOf(a: PlacedActor, saveTable: number): Mark | undefined {
    if (a.name !== LOOSE_HEART) return undefined;
    const no = byteOf(a, 1) - SAVED_FROM;
    const heart = HEARTS.find(h => 'loose' in h.at && h.at.loose[0] === saveTable && h.at.loose[1] === no);
    return heart && heartMark(heart, 'Piece of Heart');
}

function poeMark(a: PlacedActor, saveTable: number): Mark | undefined {
    if (!POE_NAMES.has(a.name)) return undefined;
    const no = byteOf(a, 1);
    /* one that only plays a part in a scene raises no soul's switch */
    const poe = POES.find(p => p.at[0] === saveTable && p.at[1] === no);
    if (!poe) return undefined;
    return {
        id: poePinId(saveTable, no),
        label: 'Poe',
        category: PIN_CATEGORIES.poes,
        collectedBy: poeGot(poe),
        since: eventSet(EVENTS.shadowCrystal),
    };
}

function bugMark(a: PlacedActor, place: Place): Mark | undefined {
    const sex = byteOf(a, 0) & FEMALE ? 'female' : 'male';
    const found = Object.entries(BUG_SPOTS).find(
        ([id, s]) => s.thing === a.name && s.in === place.name && id.endsWith(`-${sex}`),
    );
    const bug = found && BUGS.find(b => found[0] === `${b.id}-${sex}`);
    if (!bug) return undefined;
    return {
        id: bugPinId(found[0]),
        label: `${bug.name}, ${sex}`,
        category: PIN_CATEGORIES.bugs,
        collectedBy: itemGot(bug.itemNos[sex === 'male' ? 0 : 1]),
    };
}

function wolfMark(a: PlacedActor, place: Place): Mark | undefined {
    if (a.name === STONE) {
        const w = WOLVES.find(o => o.no === byteOf(a, 2) - FIRST_TUNE + FIRST_CALLED && o.stone.in === place.name);
        return w && { id: stonePinId(w), label: 'Howling stone', category: PIN_CATEGORIES.wolves, collectedBy: w.howled };
    }
    if (a.name !== WOLF) return undefined;
    const w = WOLVES.find(o => o.no === byteOf(a, 1) && o.wolf.in === place.name);
    return w && { id: wolfPinId(w), label: 'Golden wolf', category: PIN_CATEGORIES.wolves, collectedBy: w.met, since: w.howled };
}

/** The pieces someone in this room gives. */
const givenHearts = (actors: readonly PlacedActor[], { place, room }: SideRoom): MapLandmark[] =>
    HEARTS.flatMap(h => {
        if (!('from' in h.at) || h.in !== place.name || h.at.from.room !== room) return [];
        const who = findPlaced(h.id, h.at.from, { room, actors });
        return who ? [pinOf(who, heartMark(h, h.at.label))] : [];
    });

export function sidePins(actors: readonly PlacedActor[], room: SideRoom): MapLandmark[] {
    const { place, saveTable } = room;
    return [
        ...actors.flatMap(a => {
            const mark =
                heartMarkOf(a, saveTable) ?? poeMark(a, saveTable) ?? bugMark(a, place) ?? wolfMark(a, place);
            return mark ? [pinOf(a, mark)] : [];
        }),
        ...givenHearts(actors, room),
    ];
}
