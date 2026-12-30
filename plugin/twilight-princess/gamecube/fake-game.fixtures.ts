import { Bytes } from '@gameslate/sdk';
import type { GameMemory } from '@gameslate/sdk/plugin';
import { SAVE, SAVE_BYTES, STAGE_BITS, STAGE_BITS_BYTES } from '../save-block.js';
import { PLAYING, type FakeState } from '../dusklight/fake-game.fixtures.js';
import { START_STAGE } from '../sample.js';
import { ACTOR, GAME_INFO, GLOBALS, US_DISC } from './builds.js';

/* A console's memory with the game in it, made up: the few places the source reads, big-endian. */

export const LINK_AT = 0x8100_2000;

export class FakeGameCube {
    readonly reads: number[] = [];
    /** an address whose reads fail */
    blocked: number | undefined;
    /** added to the frame count at each read of it, for as many reads as listed */
    frameSteps: number[] = [];
    private frame = 100;
    private readonly regions = new Map<number, Uint8Array>();
    readonly memory: GameMemory;

    constructor(state: FakeState = PLAYING, buildId: string = US_DISC) {
        const put = (at: number, bytes: number, fill: (view: DataView) => void): void => {
            const region = new Uint8Array(bytes);
            fill(new DataView(region.buffer));
            this.regions.set(at, region);
        };
        const info = GLOBALS.gameInfo;
        put(info + GAME_INFO.save, SAVE_BYTES, v => {
            v.setUint16(SAVE.maxLife, state.maxLife);
            v.setUint16(SAVE.life, state.life);
            v.setUint16(SAVE.rupee, state.rupees);
            /* nothing carried */
            for (let slot = 0; slot < 24; slot++) v.setUint8(SAVE.slots + slot, 0xff);
        });
        put(info + GAME_INFO.stageBits, STAGE_BITS_BYTES, v => {
            for (const no of state.current) v.setUint32(STAGE_BITS.tbox + (no >> 5) * 4, (1 << (no & 31)) >>> 0);
        });
        put(info + GAME_INFO.saveTable, 1, v => v.setInt8(0, state.saveTable));
        put(info + GAME_INFO.startStage, START_STAGE.bytes, v => {
            [...state.stage].forEach((c, i) => v.setUint8(START_STAGE.name + i, c.charCodeAt(0)));
            v.setInt8(START_STAGE.layer, state.layer);
        });
        put(info + GAME_INFO.player, 4, v => v.setUint32(0, state.link ? LINK_AT : 0));
        put(GLOBALS.stayRoom, 1, v => v.setInt8(0, state.stayRoom));
        put(GLOBALS.frames, 4, () => undefined);
        const { link } = state;
        if (link)
            put(LINK_AT, ACTOR.bytes, v => {
                v.setInt16(ACTOR.name, link.name);
                [link.x, link.y, link.z].forEach((n, i) => v.setFloat32(ACTOR.pos + 4 * i, n));
                v.setInt16(ACTOR.shapeAngleY, link.angleY);
                v.setInt8(ACTOR.room, link.room);
            });
        this.memory = {
            buildId,
            commandLine: [],
            /* the core's GameCube reader: addresses are the console's own */
            moduleBase: 0n,
            read: (address, bytes) => {
                const at = Number(address);
                this.reads.push(at);
                const region = this.regions.get(at);
                if (at === this.blocked || !region || bytes > region.length) return null;
                if (at === GLOBALS.frames) {
                    this.frame += this.frameSteps.shift() ?? 0;
                    new DataView(region.buffer).setUint32(0, this.frame);
                }
                return new Bytes(region.slice(0, bytes));
            },
            isValidRange: address => this.regions.has(Number(address)),
            resolveSymbol: () => null,
            refreshMappings: () => undefined,
        };
    }
}
