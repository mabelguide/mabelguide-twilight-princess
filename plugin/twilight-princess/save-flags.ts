/*! Derived from zeldaret/tp (CC0-1.0): d_save.cpp's isTbox, isVisitedRoom, isStageBossEnemy, isCollectCrystal, isCollectMirror, isFirstBit, isEventBit, isLetterGetFlag, isDungeonItem, getSave and putSave, and d_stage.cpp's dStage_stagInfoInit */
import { guard, type Bytes, type Condition } from '@mabelguide/sdk';
import {
    EVENT_BYTES,
    NO_TABLE,
    SAVE,
    SAVE_TABLES,
    STAGE_BITS,
    STAGE_BITS_BYTES,
    VISITED_BYTES,
    VISITED_TABLES,
} from './save-block.js';

/*
 * The chests opened, streamed as one flag set the map's pins test: 8 bytes for each of the 32 save
 * tables. Bit i of a table is byte i >> 3 of its 8, mask 1 << (i & 7).
 *
 * The stage Link is in works on a copy of its table, taken as the stage starts and put back when it
 * ends, so that table is read from the copy, by the number the game took it from.
 */

export const CHESTS_SET = 'chests';
export const CHESTS_PER_TABLE = 64;
const TABLE_BYTES = CHESTS_PER_TABLE / 8;

export const chestOpened = (table: number, no: number): Condition => {
    guard(table >= 0 && table < SAVE_TABLES, `no save table ${table}`);
    guard(no >= 0 && no < CHESTS_PER_TABLE, `no chest bit ${no}`);
    return { bit: { set: CHESTS_SET, index: table * TABLE_BYTES + (no >> 3), mask: 1 << (no & 7) } };
};

/* a big-endian word as the little-endian bytes the set numbers its bits by */
const wordBytes = (w: number): number[] => [w & 0xff, (w >>> 8) & 0xff, (w >>> 16) & 0xff, w >>> 24];

/** Where every save table's bits are: `current` is the table Link's stage works on, in `copy`. */
function saveTables(save: Bytes, copy: Bytes, current: number): Array<{ from: Bytes; at: number }> {
    guard(
        current === NO_TABLE || (current >= 0 && current < SAVE_TABLES),
        `the stage's save table ${current} is not -1..${SAVE_TABLES - 1}`,
    );
    return Array.from({ length: SAVE_TABLES }, (_, table) =>
        table === current ? { from: copy, at: 0 } : { from: save, at: SAVE.stageBits + table * STAGE_BITS_BYTES },
    );
}

/** The chests opened in every table. */
export const chestFlags = (save: Bytes, copy: Bytes, current: number): number[] =>
    saveTables(save, copy, current).flatMap(({ from, at }) =>
        [from.readUInt32BE(at + STAGE_BITS.tbox), from.readUInt32BE(at + STAGE_BITS.tbox + 4)].flatMap(wordBytes),
    );

/** The switches raised in every table: 16 bytes each, numbered as the chests are. */
export const SWITCHES_SET = 'switches';
const SWITCH_WORDS = 4;
export const switchOn = (table: number, no: number): Condition => {
    guard(table >= 0 && table < SAVE_TABLES, `no save table ${table}`);
    guard(no >= 0 && no < SWITCH_WORDS * 32, `no switch the save keeps is ${no}`);
    return { bit: { set: SWITCHES_SET, index: table * SWITCH_WORDS * 4 + (no >> 3), mask: 1 << (no & 7) } };
};
export const switchFlags = (save: Bytes, copy: Bytes, current: number): number[] =>
    saveTables(save, copy, current).flatMap(({ from, at }) => words(from, at + STAGE_BITS.switches, SWITCH_WORDS));

/** A byte for every save table: what is found of a dungeon, and whether its boss fell. */
export const DUNGEONS_SET = 'dungeons';
const BOSS_FELL = 1 << 3;
export const dungeonFlags = (save: Bytes, copy: Bytes, current: number): number[] =>
    saveTables(save, copy, current).map(({ from, at }) => from.readUInt8(at + STAGE_BITS.dungeonItems));
export const bigKeyGot = (table: number): Condition => ({
    bit: { set: DUNGEONS_SET, index: table, mask: DUNGEON_BITS.bigKey },
});
export const bossFell = (table: number): Condition => ({ bit: { set: DUNGEONS_SET, index: table, mask: BOSS_FELL } });

/** The rooms Link has walked into, by the table each stage's rooms are kept in: bit n of a table is
 * byte n >> 3 of its 8. */
export const VISITED_SET = 'visited';
export const been = (table: number, room: number): Condition => {
    guard(table >= 0 && table < VISITED_TABLES, `no table of rooms ${table}`);
    guard(room >= 0 && room < VISITED_BYTES * 8, `no room ${room}`);
    return { bit: { set: VISITED_SET, index: table * VISITED_BYTES + (room >> 3), mask: 1 << (room & 7) } };
};

/** Two bytes: the Fused Shadows held, and the Mirror Shards. */
export const RELICS_SET = 'relics';
export const relicGot = (kind: 'fused' | 'mirror', no: number): Condition => ({
    bit: { set: RELICS_SET, index: kind === 'fused' ? 0 : 1, mask: 1 << no },
});

/** Every item number ever got: bit n is byte n >> 3, mask 1 << (n & 7). */
export const GOT_SET = 'got-items';
/** The letters received, by their number, as the items are. */
export const LETTERS_SET = 'letters';
/** The story's flags. */
export const EVENTS_SET = 'events';
/** One byte: the map, the compass and the big key of the dungeon Link is in. */
export const DUNGEON_SET = 'dungeon';
export const DUNGEON_BITS = { map: 1 << 0, compass: 1 << 1, bigKey: 1 << 2 } as const;

const numbered = (set: string, no: number): Condition => ({
    bit: { set, index: no >> 3, mask: 1 << (no & 7) },
});
export const itemGot = (itemNo: number): Condition => numbered(GOT_SET, itemNo);
export const letterGot = (no: number): Condition => numbered(LETTERS_SET, no);
/** A story flag by the game's own number, 0xBBMM. */
export const eventSet = (no: number): Condition => ({
    bit: { set: EVENTS_SET, index: no >> 8, mask: no & 0xff },
});

const words = (save: Bytes, at: number, count: number): number[] =>
    Array.from({ length: count }, (_, i) => wordBytes(save.readUInt32BE(at + i * 4))).flat();

/** The save's own bits, as the conditions above name them. */
export const saveFlags = (save: Bytes): Record<string, number[]> => ({
    [GOT_SET]: words(save, SAVE.gotItems, 8),
    [LETTERS_SET]: words(save, SAVE.letters, 2),
    [VISITED_SET]: words(save, SAVE.visited, (VISITED_TABLES * VISITED_BYTES) / 4),
    [RELICS_SET]: [save.readUInt8(SAVE.fusedShadows), save.readUInt8(SAVE.mirrorShards)],
    [EVENTS_SET]: Array.from({ length: EVENT_BYTES }, (_, i) => save.readUInt8(SAVE.events + i)),
});
