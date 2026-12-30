/*! Derived from zeldaret/tp (CC0-1.0): which globals hold the running game (d_com_inf_game.h, d_stage.h, c_counter.h) */
import type { GameMemory, GamePlugin } from '@mabelguide/sdk/plugin';
import { GAME_ID } from '../game-id.js';
import { sampleGame, stageName, START_STAGE } from '../sample.js';
import { SAVE_BYTES, STAGE_BITS_BYTES } from '../save-block.js';
import { stateOf, type LinkActor, type RawGame } from '../state.js';
import { ACTOR, GAME_INFO, GLOBALS, US_DISC } from './builds.js';

/* The GameCube game in an emulator: its memory as the app's GameCube reader gives it, big-endian,
 * at the console's own addresses. */

const info = (field: number): bigint => BigInt(GLOBALS.gameInfo + field);

function readLink(memory: GameMemory, at: number): LinkActor | null {
    const actor = memory.read(BigInt(at), ACTOR.bytes);
    if (!actor) return null;
    return {
        name: actor.readInt16BE(ACTOR.name),
        x: actor.readFloatBE(ACTOR.pos),
        y: actor.readFloatBE(ACTOR.pos + 4),
        z: actor.readFloatBE(ACTOR.pos + 8),
        angleY: actor.readInt16BE(ACTOR.shapeAngleY),
        room: actor.readInt8(ACTOR.room),
    };
}

/** One read of everything, or null when any of it can't be read: the sample is then dropped. */
function readOnce(memory: GameMemory): RawGame | null {
    const start = memory.read(info(GAME_INFO.startStage), START_STAGE.bytes);
    const stay = memory.read(BigInt(GLOBALS.stayRoom), 1);
    const save = memory.read(info(GAME_INFO.save), SAVE_BYTES);
    const stageBits = memory.read(info(GAME_INFO.stageBits), STAGE_BITS_BYTES);
    const table = memory.read(info(GAME_INFO.saveTable), 1);
    const pointer = memory.read(info(GAME_INFO.player), 4)?.readUInt32BE(0);
    if (!start || !stay || !save || !stageBits || !table || pointer === undefined) return null;
    const link = pointer === 0 ? null : readLink(memory, pointer);
    if (pointer !== 0 && !link) return null;
    return {
        stage: stageName(start),
        layer: start.readInt8(START_STAGE.layer),
        stayRoom: stay.readInt8(0),
        link,
        save,
        stageBits,
        saveTable: table.readInt8(0),
        /* the one disc read is the game as it was sold (builds.ts) */
        items: 'vanilla',
    };
}

export const gamecubeSource: GamePlugin = {
    gameId: GAME_ID,
    stateSchemaVersion: 2,
    capabilities: ['location', 'stats', 'map_2d', 'objectives'],
    supportedBuildIds: new Map([[US_DISC, { region: 'GameCube (US)' }]]),
    executableHints: [],
    createSession: memory => {
        if (memory.buildId !== US_DISC) return null;
        const frames = () => memory.read(BigInt(GLOBALS.frames), 4)?.readUInt32BE(0) ?? null;
        return {
            poll: () => {
                const raw = sampleGame(frames, () => readOnce(memory));
                return raw ? stateOf(raw, Date.now()) : null;
            },
            close: () => undefined,
        };
    },
};
