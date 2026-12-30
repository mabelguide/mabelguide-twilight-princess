/*! Derived from zeldaret/tp (CC0-1.0): what each field means (d_save.h, d_com_inf_game.h), and that the player is always Link's actor (d_a_alink.cpp) */
import { guard, type Bytes, type GameState, type Position3D } from '@mabelguide/sdk';
import { collectionCounts } from './collection.js';
import { inventoryOf } from './inventory.js';
import { BAG_SLOTS, bagCount } from './items.js';
import { getPlace, isDungeon, isTitle, MENUS } from './places.js';
import { LIFE_PER_HEART, MAX_LIFE_PER_CONTAINER, SAVE, STAGE_BITS } from './save-block.js';
import { CHESTS_SET, chestFlags, DUNGEON_SET, dungeonFlags, DUNGEONS_SET, saveFlags, switchFlags, SWITCHES_SET } from './save-flags.js';

/*
 * What a source read of the game, in one consistent sample, and the state it is. Nothing here knows
 * which build or machine it came from: the PC port's source fills it (dusklight/source.ts), or the
 * disc's in an emulator (gamecube/source.ts).
 */

export interface LinkActor {
    /** the actor's process name (fpcNm_*) */
    readonly name: number;
    readonly x: number;
    readonly y: number;
    readonly z: number;
    /** s16, a whole turn is 0x10000 */
    readonly angleY: number;
    readonly room: number;
}

/** The game's items are where it put them, shuffled, or nothing says which. */
export type Items = 'vanilla' | 'randomizer' | 'unknown';

export interface RawGame {
    /** the stage started, its name and the layer asked for */
    readonly stage: string;
    readonly layer: number;
    /** the room the stage keeps, -1 while it has none */
    readonly stayRoom: number;
    /** the player's actor; null while there is none */
    readonly link: LinkActor | null;
    readonly save: Bytes;
    /** the running stage's copy of its save table, and that table's number */
    readonly stageBits: Bytes;
    readonly saveTable: number;
    readonly items: Items;
}

/** fpcNm_ALINK_e: Link, as a wolf too */
export const LINK_PROCESS = 0x0fd;
const ANGLE_UNITS = 0x10000;

export function phaseOf(raw: RawGame): GameState['phase'] {
    /* the title comes first: its scene runs with a Link of its own, behind the launcher too */
    if (isTitle(raw.stage, raw.layer)) return 'title';
    if (raw.stage === '' || raw.link === null) return 'loading';
    if (raw.link.name !== LINK_PROCESS || raw.stayRoom < 0) return 'loading';
    return raw.link.room === raw.stayRoom ? 'in_stage' : 'loading';
}

function positionOf(link: LinkActor): Position3D {
    guard([link.x, link.y, link.z].every(Number.isFinite), "Link's position is not a number");
    const turn = (link.angleY & 0xffff) / ANGLE_UNITS;
    return { x: link.x, y: link.y, z: link.z, headingDeg: turn * 360, roomId: link.room };
}

function countersOf(save: Bytes): Record<string, number> {
    const maxLife = save.readUInt16BE(SAVE.maxLife);
    const maxOil = save.readUInt16BE(SAVE.maxOil);
    return {
        hearts: save.readUInt16BE(SAVE.life) / LIFE_PER_HEART,
        /* whole containers, as the screen draws them: the pieces over are a part of the next */
        heartsMax: Math.floor(maxLife / MAX_LIFE_PER_CONTAINER),
        heartPieces: maxLife % MAX_LIFE_PER_CONTAINER,
        rupees: save.readUInt16BE(SAVE.rupee),
        arrows: save.readUInt8(SAVE.arrows),
        seeds: save.readUInt8(SAVE.seeds),
        ...Object.fromEntries(BAG_SLOTS.map((_, i) => [bagCount(i + 1), save.readUInt8(SAVE.bombs + i)])),
        /* before the lantern the save holds no oil and no room for any */
        oil: maxOil === 0 ? 0 : save.readUInt16BE(SAVE.oil) / maxOil,
        ...collectionCounts(save),
        /* the save's own count, which the 60 switches agree with */
        poeSouls: save.readUInt8(SAVE.poeSouls),
    };
}

/** The keys in hand and what is found of the dungeon Link is in; a small key can be had outside one too. */
function dungeonOf(raw: RawGame): { counters: Record<string, number>; flagSets: Record<string, number[]> } {
    const keys = raw.stageBits.readUInt8(STAGE_BITS.keys);
    const inDungeon = isDungeon(raw.stage);
    return {
        counters: inDungeon || keys > 0 ? { smallKeys: keys } : {},
        flagSets: inDungeon ? { [DUNGEON_SET]: [raw.stageBits.readUInt8(STAGE_BITS.dungeonItems)] } : {},
    };
}

export function stateOf(raw: RawGame, asOf: number): GameState {
    const phase = phaseOf(raw);
    const provenance = { source: 'ram' as const, asOf };
    if (phase !== 'in_stage' || !raw.link)
        /* no place while a stage loads: Link's room isn't set yet, and a stage may hold several */
        return { phase, provenance, locationId: MENUS.id, position: null, objectives: {}, flags: {} };
    const dungeon = dungeonOf(raw);
    return {
        phase,
        provenance,
        locationId: getPlace(raw.stage, raw.stayRoom).id,
        position: positionOf(raw.link),
        counters: { ...countersOf(raw.save), ...dungeon.counters },
        flagSets: {
            [CHESTS_SET]: chestFlags(raw.save, raw.stageBits, raw.saveTable),
            [SWITCHES_SET]: switchFlags(raw.save, raw.stageBits, raw.saveTable),
            [DUNGEONS_SET]: dungeonFlags(raw.save, raw.stageBits, raw.saveTable),
            ...saveFlags(raw.save),
            ...dungeon.flagSets,
        },
        ...inventoryOf(raw.save),
        /* 'unknown' is no variant the pack declares: the core then holds back what a shuffled game
         * would make false, as it does for the randomizer */
        variant: raw.items,
        objectives: {},
        flags: {},
    };
}
