/*! Derived from TwilitRealm/dusklight (CC0-1.0): which globals hold the running game */
import { guard, type Bytes } from '@gameslate/sdk';
import { seqlockSample, type GameMemory, type GamePlugin } from '@gameslate/sdk/plugin';
import { GAME_ID } from '../game-id.js';
import { SAVE_BYTES, STAGE_BITS_BYTES } from '../save-block.js';
import { stateOf, type LinkActor, type RawGame } from '../state.js';
import { DUSKLIGHT_BUILDS, START_STAGE, type DusklightBuild } from './builds.js';
import { readItems } from './game-mode.js';

/* Dusklight, the PC port of Twilight Princess: a native program, read by each release's own table. */

/** A stage's name: at most 8 bytes, ended by a NUL when shorter. */
function stageName(bytes: Bytes): string {
    const end = bytes.indexOf(0, START_STAGE.name);
    const most = START_STAGE.name + START_STAGE.nameBytes;
    return bytes.toString('latin1', START_STAGE.name, end < 0 || end > most ? most : end);
}

function readLink(memory: GameMemory, build: DusklightBuild, at: bigint): LinkActor | null {
    const o = build.actor;
    const actor = memory.read(at, o.bytes);
    if (!actor) return null;
    return {
        name: actor.readInt16LE(o.name),
        x: actor.readFloatLE(o.pos),
        y: actor.readFloatLE(o.pos + 4),
        z: actor.readFloatLE(o.pos + 8),
        angleY: actor.readInt16LE(o.shapeAngleY),
        room: actor.readInt8(o.room),
    };
}

/** One read of everything, or null when any of it can't be read: the sample is then dropped. */
function readOnce(memory: GameMemory, build: DusklightBuild): RawGame | null {
    const { globals, gameInfo: g } = build;
    const at = (distance: number) => memory.moduleBase + BigInt(distance);
    const info = (field: number) => at(globals.gameInfo + field);
    const start = memory.read(info(g.startStage), START_STAGE.bytes);
    const stay = memory.read(at(globals.stayRoom), 1);
    const save = memory.read(info(g.save), SAVE_BYTES);
    const stageBits = memory.read(info(g.stageBits), STAGE_BITS_BYTES);
    const table = memory.read(info(g.saveTable), 1);
    const pointer = memory.read(info(g.player), 8)?.readBigUInt64LE(0);
    const items = readItems(memory, at(globals.gameMode), build.strings);
    if (!start || !stay || !save || !stageBits || !table || pointer === undefined || !items) return null;
    const link = pointer === 0n ? null : readLink(memory, build, pointer);
    if (pointer !== 0n && !link) return null;
    return {
        stage: stageName(start),
        layer: start.readInt8(START_STAGE.layer),
        stayRoom: stay.readInt8(0),
        link,
        save,
        stageBits,
        saveTable: table.readInt8(0),
        items,
    };
}

export function readDusklight(memory: GameMemory, build: DusklightBuild): RawGame | null {
    const frames = memory.moduleBase + BigInt(build.globals.frames);
    const sampled = seqlockSample(
        () => memory.read(frames, 4)?.readUInt32LE(0) ?? null,
        /* 'failed', not null, which would stop the retries: an actor freed under the read is gone
         * with its frame, and the next try is whole */
        () => readOnce(memory, build) ?? 'failed',
    );
    return sampled === null || sampled.value === 'failed' ? null : sampled.value;
}

const label = (b: DusklightBuild) => `Dusklight ${b.version} (${b.os === 'linux' ? 'Linux' : 'Windows'})`;

export const dusklightSource: GamePlugin = {
    gameId: GAME_ID,
    stateSchemaVersion: 2,
    capabilities: ['location', 'stats', 'map_2d', 'objectives'],
    supportedBuildIds: new Map([...DUSKLIGHT_BUILDS].map(([id, b]) => [id, { region: label(b) }])),
    executableHints: ['dusklight', 'dusklight.exe'],
    createSession: memory => {
        /* the program's own id says which release it is: one not in the table is never read */
        const build = memory.buildId === null ? undefined : DUSKLIGHT_BUILDS.get(memory.buildId);
        if (!build) return null;
        guard(memory.moduleBase > 0n, 'the program has no load address');
        return {
            poll: () => {
                /* the game maps its heap, Link in it, after the app attached: list its memory again */
                memory.refreshMappings();
                const raw = readDusklight(memory, build);
                return raw ? stateOf(raw, Date.now()) : null;
            },
            close: () => undefined,
        };
    },
};
