/*! Derived from zeldaret/tp (CC0-1.0): the chunk list and its entries (d_stage.h: dStage_fileHeader, stage_actor_data_class, stage_tgsc_data_class, stage_scls_info_class, stage_stag_info_class, dStage_FileList2_dt_c), and a dungeon's floors by height (dMapInfo_n::getFloorParameter, d_map_path_dmap.cpp) */
import { Bytes, guard } from '@mabelguide/sdk';

/*
 * A stage's or a room's chunk file (`dzs/stage.dzs`, `dzr/room.dzr`): a count, then 12-byte headers
 * (a four-letter tag, how many entries, where they start). Four kinds are read: the actors placed
 * (the base list and fifteen story layers of each), the exits, the stage's own settings, and a
 * dungeon room's lowest and highest floor. The Wind Waker's chunks are close to these, but an exit
 * is a byte longer here and the floors are kept another way.
 */

const HEADER_BYTES = 12;
const NAME_BYTES = 8;
const ACTOR_BYTES = 0x20;
/** an actor with a size: three bytes and a pad after the rest */
const SCALED_BYTES = 0x24;
const EXIT_BYTES = 0xd;
const STAGE_BYTES = 0x3c;
const ROOM_BYTES = 0x20;
const LAYERS = '0123456789abcde';

interface Chunk {
    readonly count: number;
    readonly at: number;
}

export class ChunkFile {
    readonly bytes: Bytes;
    private readonly chunks = new Map<string, Chunk>();

    constructor(data: Uint8Array) {
        this.bytes = new Bytes(data);
        const count = this.bytes.readUInt32BE(0);
        guard(4 + count * HEADER_BYTES <= data.length, `${count} chunks run off the file`);
        for (let i = 0; i < count; i++) {
            const at = 4 + i * HEADER_BYTES;
            const tag = this.bytes.toString('latin1', at, at + 4);
            guard(!this.chunks.has(tag), `a chunk file has two ${tag} chunks`);
            this.chunks.set(tag, {
                count: this.bytes.readInt32BE(at + 4),
                at: this.bytes.readUInt32BE(at + 8),
            });
        }
    }

    /** Where each entry of a chunk starts; none for a file without it. */
    entries(tag: string, entryBytes: number): number[] {
        const chunk = this.chunks.get(tag);
        if (!chunk) return [];
        guard(
            chunk.count >= 0 && chunk.at + chunk.count * entryBytes <= this.bytes.length,
            `${tag}: ${chunk.count} entries at ${chunk.at} run off the file`,
        );
        return Array.from({ length: chunk.count }, (_, i) => chunk.at + i * entryBytes);
    }

    /** Where a chunk of one record starts, whatever it counts; undefined for a file without it. */
    findRecord(tag: string): number | undefined {
        const chunk = this.chunks.get(tag);
        return chunk && chunk.count > 0 ? chunk.at : undefined;
    }

    name(at: number): string {
        const end = this.bytes.indexOf(0, at);
        const most = at + NAME_BYTES;
        return this.bytes.toString('latin1', at, end < 0 || end > most ? most : end);
    }
}

/** ACTR: what stands there; TRES: chests; SCOB: things with a size; DOOR: doors. */
export type ActorList = 'ACTR' | 'TRES' | 'SCOB' | 'DOOR';

/* each list's own tag, and its layers' with the layer's digit after */
const LISTS: Record<ActorList, { tag: string; layer: string; bytes: number }> = {
    ACTR: { tag: 'ACTR', layer: 'ACT', bytes: ACTOR_BYTES },
    TRES: { tag: 'TRES', layer: 'TRE', bytes: ACTOR_BYTES },
    SCOB: { tag: 'SCOB', layer: 'SCO', bytes: SCALED_BYTES },
    DOOR: { tag: 'Door', layer: 'Doo', bytes: SCALED_BYTES },
};

export interface PlacedActor {
    readonly name: string;
    readonly list: ActorList;
    /** the story layer it is on, a digit; '' for what is on them all */
    readonly layer: string;
    readonly params: number;
    readonly x: number;
    readonly y: number;
    readonly z: number;
}

/** Everything of these lists the file places, the base list first, then each story layer's. */
export function parseActors(data: Uint8Array, lists: readonly ActorList[]): PlacedActor[] {
    const file = new ChunkFile(data);
    return lists.flatMap(list => {
        const { tag, layer, bytes } = LISTS[list];
        const tags = [{ t: tag, on: '' }, ...[...LAYERS].map(on => ({ t: layer + on, on }))];
        return tags.flatMap(({ t, on }) =>
            file.entries(t, bytes).map((at): PlacedActor => {
                const p = at + NAME_BYTES;
                const [x, y, z] = [p + 4, p + 8, p + 12].map(o => file.bytes.readFloatBE(o));
                guard(
                    x !== undefined && y !== undefined && z !== undefined && [x, y, z].every(Number.isFinite),
                    `${t}: an actor's place is not a number`,
                );
                return { name: file.name(at), list, layer: on, params: file.bytes.readUInt32BE(p), x, y, z };
            }),
        );
    });
}

export interface Exit {
    readonly stage: string;
    /** -1: the disc names no room */
    readonly room: number;
}

export function parseExits(data: Uint8Array): Exit[] {
    const file = new ChunkFile(data);
    return file
        .entries('SCLS', EXIT_BYTES)
        .map(at => ({ stage: file.name(at), room: file.bytes.readInt8(at + 9) }));
}

export interface StageSettings {
    /** which of the save's 32 tables keeps the stage's bits */
    readonly saveTable: number;
    /** the height from one floor's start to the next */
    readonly floorHeight: number;
    /** how far over a floor's start the one above it begins */
    readonly floorStart: number;
}

const SAVE_TABLE_AT = 0x09;
const FLOOR_AT = 0x1a;

export function parseStage(data: Uint8Array): StageSettings {
    const file = new ChunkFile(data);
    const [at] = file.entries('STAG', STAGE_BYTES);
    guard(at !== undefined, 'the stage file has no settings (STAG)');
    const [gap, up, down] = [0, 2, 4].map(o => file.bytes.readInt16BE(at + FLOOR_AT + o));
    guard(gap !== undefined && up !== undefined && down !== undefined && gap > 0, 'STAG: no floor height');
    return {
        saveTable: (file.bytes.readUInt8(at + SAVE_TABLE_AT) >> 1) & 0x1f,
        floorHeight: gap,
        /* between the two heights the game keeps the floor Link is on: their middle is where it
         * settles on one when it has none (calcNowStayFloorNo) */
        floorStart: (Math.abs(up) + gap - Math.abs(down)) / 2,
    };
}

/** The floor a height is on, 0 the ground floor. */
export const floorOf = (stage: StageSettings, y: number): number =>
    Math.floor((y - stage.floorStart) / stage.floorHeight) + 1;

/** The height a floor starts at. */
export const floorBottom = (stage: StageSettings, floor: number): number =>
    (floor - 1) * stage.floorHeight + stage.floorStart;

export interface FloorSpan {
    readonly lowest: number;
    readonly highest: number;
}

/** A dungeon room's floors, from its own file in the stage's archive; undefined when it has none. */
export function parseFloorSpan(data: Uint8Array): FloorSpan | undefined {
    const file = new ChunkFile(data);
    const [at] = file.entries('FILI', ROOM_BYTES);
    if (at === undefined) return undefined;
    const span = { lowest: file.bytes.readInt8(at + 0x10), highest: file.bytes.readInt8(at + 0x11) };
    guard(span.lowest <= span.highest, 'FILI: a room whose lowest floor is over its highest');
    return span;
}
