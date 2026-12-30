/*! Derived from zeldaret/tp (CC0-1.0): d_save.h's dSv_save_c, dSv_player_c and its parts, dSv_event_c and dSv_memBit_c, as TwilitRealm/dusklight (CC0-1.0) keeps them, and which hearts its counts stand for (d_meter2.cpp) */

/*
 * The saved file as the game holds it in memory, `dSv_save_c`. Its numbers are big-endian on every
 * build, the PC port's too (it keeps the console's save as it was), so this layout is shared by
 * whatever reads the game. Where the block starts is each build's own (dusklight/builds.ts,
 * gamecube/builds.ts). The offsets are from the block's start; both folders' builds.test.ts hold them.
 */

export const SAVE_BYTES = 0x958;

export const SAVE = {
    /** u16, five to a heart container (a piece of heart is one) */
    maxLife: 0x00,
    /** u16, in quarters of a heart */
    life: 0x02,
    rupee: 0x04,
    /** u16, both: the lantern's */
    maxOil: 0x06,
    oil: 0x08,
    /** u8: the item number of the clothes worn */
    clothes: 0x13,
    /** u8: 0, 1 or 2 */
    wallet: 0x19,
    /** u8[24]: an item number in each slot (items.ts) */
    slots: 0x9c,
    /** u32[8]: a bit for each item number ever got */
    gotItems: 0xcc,
    arrows: 0xec,
    /** u8[3], a bag each */
    bombs: 0xed,
    seeds: 0xf4,
    arrowsMax: 0xf8,
    /** u8, both: a bit for each piece */
    fusedShadows: 0x109,
    mirrorShards: 0x10a,
    poeSouls: 0x10c,
    /** u32[2]: a bit for each letter received */
    letters: 0x11c,
    /** u16[16]: how many of each fish were caught */
    fish: 0x16c,
    /** dSv_memory_c[32]: each save table's bits as the stage left them */
    stageBits: 0x1f0,
    /** u32[2] for each of 64 tables: the rooms Link has walked into, written as he does */
    visited: 0x5f0,
    /** u8[256]: the story's flags, each named by its byte and mask, 0xBBMM */
    events: 0x7f0,
} as const;

/** dSv_memBit_c: one save table's bits. */
export const STAGE_BITS_BYTES = 0x20;
export const STAGE_BITS = {
    /** u32[2]: the chests opened */
    tbox: 0x00,
    /** u32[4]: what is moved, opened or beaten there for good */
    switches: 0x08,
    /** u8: the small keys in hand there */
    keys: 0x1c,
    /** u8: bit 0 the map, 1 the compass, 2 the big key, 3 the boss fell */
    dungeonItems: 0x1d,
} as const;
/** dSv_save_c::STAGE_MAX */
export const SAVE_TABLES = 32;
/** dSv_save_c::STAGE2_MAX, and what one of dSv_memory2_c holds */
export const VISITED_TABLES = 64;
export const VISITED_BYTES = 8;
/** the table number while no stage has one (dSv_danBit_c after resetDan) */
export const NO_TABLE = -1;

export const EVENT_BYTES = 0x100;

export const LIFE_PER_HEART = 4;
export const MAX_LIFE_PER_CONTAINER = 5;
