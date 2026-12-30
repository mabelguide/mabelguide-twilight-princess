/*! Derived from zeldaret/tp (CC0-1.0): the globals of its GZ2E01 symbols.txt, and dComIfG_inf_c's and fopAc_ac_c's layouts */

/*
 * The US GameCube disc, read in an emulator's memory. Addresses are the console's own; every number
 * here is one of tools/probes/tp-probe.mjs's, saved in fixtures/, and builds.test.ts holds them to it.
 */

/** The disc's id and revision, from its header, as the app reads them. The manifest pins the whole
 * image's sha1 too, and the app reads no other image with that id: a patched disc, whose items may be
 * shuffled, never gets as far as this pack. */
export const US_DISC = 'GZ2E01.00';

export const GLOBALS = {
    gameInfo: 0x804061c0,
    stayRoom: 0x80450d64,
    /** u32, counted up as each frame's logic ends: the same before and after a read no frame ended
     * under, which may still be inside one (sample.ts) */
    frames: 0x80430cd8,
} as const;

/** Fields of dComIfG_inf_c, from its start. */
export const GAME_INFO = {
    save: 0x0,
    /** the running stage's copy of its save table (dSv_info_c::mMemory) */
    stageBits: 0x958,
    /** s8, the number of that table (dSv_danBit_c::mStageNo) */
    saveTable: 0x978,
    startStage: 0x4e00,
    /** the player's actor, four bytes (dComIfG_play_c::mPlayerInfo[0].mpPlayer) */
    player: 0x5dac,
} as const;

/** fopAc_ac_c: the fields up to `bytes` are read in one go. */
export const ACTOR = { name: 0x8, pos: 0x4d0, room: 0x4e2, shapeAngleY: 0x4e6, bytes: 0x4e8 } as const;
