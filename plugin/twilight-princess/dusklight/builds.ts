/*! Derived from TwilitRealm/dusklight (CC0-1.0) at v2.0.3 and v2.0.4: where each release keeps the game's globals, by its own symbol table, and its struct layouts */

/*
 * Dusklight's releases, by the id each program carries (an ELF's GNU build id, a PE's CodeView GUID).
 * `globals` are distances from where the program is loaded, taken from the symbol table inside each
 * release; `offsets` come from `offsetof` against that release's headers (Linux) and from the type
 * stream of its own debug file (Windows). fixtures/ holds both outputs whole, and builds.test.ts
 * holds every number here to them. How a new release is taken in: plugin/README.md, "A new release".
 */

/** Fields of dComIfG_inf_c, from its start. */
const GAME_INFO = {
    save: 0x48,
    /** the running stage's copy of its save table (dSv_info_c::mMemory) */
    stageBits: 0x9a0,
    /** s8, the number of that table (dSv_danBit_c::mStageNo) */
    saveTable: 0x9c0,
    startStage: 0x8420,
    /** the player's actor (dComIfG_play_c::mPlayerInfo[0].mpPlayer) */
    player: 0x98c8,
} as const;

/** dStage_startStage_c */
export const START_STAGE = { name: 0x0, layer: 0xb, bytes: 0xc, nameBytes: 8 } as const;

/** fopAc_ac_c: the fields up to `bytes` are read in one go. */
export interface ActorOffsets {
    readonly name: number;
    readonly pos: number;
    readonly room: number;
    readonly shapeAngleY: number;
    readonly bytes: number;
}

/** How the build's C++ library lays out a std::string: a short one is held inside. */
export type StringLayout = 'libstdc++' | 'msvc';

export interface DusklightBuild {
    readonly version: string;
    readonly os: 'linux' | 'windows';
    readonly globals: {
        readonly gameInfo: number;
        readonly stayRoom: number;
        /** a frame counter, the same before and after a whole read */
        readonly frames: number;
        /** the game mode's id, a std::string: `vanilla`, or a mod's own */
        readonly gameMode: number;
    };
    readonly gameInfo: typeof GAME_INFO;
    readonly actor: ActorOffsets;
    readonly strings: StringLayout;
}

const LINUX = {
    os: 'linux',
    gameInfo: GAME_INFO,
    actor: { name: 0x10, pos: 0x5ac, room: 0x5be, shapeAngleY: 0x5c2, bytes: 0x5c6 },
    strings: 'libstdc++',
} as const;
const WINDOWS = {
    os: 'windows',
    gameInfo: GAME_INFO,
    actor: { name: 0x10, pos: 0x5b4, room: 0x5c6, shapeAngleY: 0x5ca, bytes: 0x5ce },
    strings: 'msvc',
} as const;

export const DUSKLIGHT_BUILDS: ReadonlyMap<string, DusklightBuild> = new Map<string, DusklightBuild>([
    [
        'aad0366a4f5b2e630730914b1a348b73fa589ea2',
        {
            version: '2.0.4',
            ...LINUX,
            globals: { gameInfo: 0x34af960, stayRoom: 0x349c8e4, frames: 0x3505d30, gameMode: 0x33e11a0 },
        },
    ],
    [
        'a1329429e1211ddf067924e2d98021e2b00546cd',
        {
            version: '2.0.3',
            ...LINUX,
            globals: { gameInfo: 0x3564ea0, stayRoom: 0x3551e24, frames: 0x35bb270, gameMode: 0x34967a0 },
        },
    ],
    [
        '89decd93e862844eb28a88d4f33c56a3',
        {
            version: '2.0.4',
            ...WINDOWS,
            globals: { gameInfo: 0x25b2698, stayRoom: 0x259b7a8, frames: 0x2617588, gameMode: 0x24f1c28 },
        },
    ],
]);
