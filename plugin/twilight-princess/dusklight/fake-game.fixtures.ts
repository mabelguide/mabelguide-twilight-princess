import { Bytes } from '@gameslate/sdk';
import type { GameMemory } from '@gameslate/sdk/plugin';
import { SAVE, SAVE_BYTES, STAGE_BITS, STAGE_BITS_BYTES } from '../save-block.js';
import { LINK_PROCESS } from '../state.js';
import { START_STAGE } from '../sample.js';
import { DUSKLIGHT_BUILDS } from './builds.js';

/* A running Dusklight, made up: the few places the source reads, laid out by the build's table. */

export const LINUX_204 = 'aad0366a4f5b2e630730914b1a348b73fa589ea2';
export const WINDOWS_204 = '89decd93e862844eb28a88d4f33c56a3';

export interface FakeState {
    stage: string;
    layer: number;
    stayRoom: number;
    saveTable: number;
    mode: string;
    link: { name: number; x: number; y: number; z: number; angleY: number; room: number } | null;
    life: number;
    maxLife: number;
    rupees: number;
    /** [table, chest number] written in the save, and numbers in the stage's own copy */
    saved: Array<[number, number]>;
    current: number[];
    /** anything else of the save, and of the stage's own copy */
    fillSave?: (save: DataView) => void;
    fillStage?: (stage: DataView) => void;
}

/** Room 4 of a stage, facing +x, 2¾ of 3 hearts and 12 rupees. */
export const PLAYING: FakeState = {
    stage: 'D_MN05',
    layer: -1,
    stayRoom: 4,
    saveTable: 16,
    mode: 'vanilla',
    link: { name: LINK_PROCESS, x: 100, y: 20, z: -300, angleY: 0x4000, room: 4 },
    life: 11,
    maxLife: 17,
    rupees: 12,
    saved: [],
    current: [],
};

const BASE = 0x5500_0000_0000n;
const ACTOR = 0x7f00_0000_1000n;
const HEAP = 0x7f00_0000_9000n;

export class FakeDusklight {
    readonly reads: Array<{ at: bigint; bytes: number }> = [];
    /** an address whose reads fail */
    blocked: bigint | undefined;
    /** added to the frame count at each read of it, for as many reads as listed */
    frameSteps: number[] = [];
    /** the core lists a program's memory when it attaches, before the game has mapped its heap: what
     * is there is readable only once the list is made again */
    private isHeapListed = false;
    private frame = 100;
    private readonly regions = new Map<bigint, Uint8Array>();
    readonly memory: GameMemory;

    constructor(
        buildId: string,
        readonly state: FakeState = PLAYING,
    ) {
        /* a release not in the table is laid out as one that is: nothing may read it */
        const build = DUSKLIGHT_BUILDS.get(buildId) ?? DUSKLIGHT_BUILDS.get(LINUX_204);
        if (!build) throw new Error('the table has no 2.0.4');
        const { globals: g, gameInfo: i, actor: o } = build;
        const put = (at: bigint, bytes: number, fill: (view: DataView) => void): void => {
            const region = new Uint8Array(bytes);
            fill(new DataView(region.buffer));
            this.regions.set(at, region);
        };
        const info = BASE + BigInt(g.gameInfo);
        const text = (view: DataView, at: number, s: string): void =>
            [...s].forEach((c, k) => view.setUint8(at + k, c.charCodeAt(0)));
        const opened = (view: DataView, at: number, no: number): void => {
            const word = at + STAGE_BITS.tbox + (no >> 5) * 4;
            view.setUint32(word, (view.getUint32(word) | (1 << (no & 31))) >>> 0);
        };
        put(info + BigInt(i.save), SAVE_BYTES, v => {
            v.setUint16(SAVE.maxLife, state.maxLife);
            v.setUint16(SAVE.life, state.life);
            v.setUint16(SAVE.rupee, state.rupees);
            for (const [t, no] of state.saved) opened(v, SAVE.stageBits + t * STAGE_BITS_BYTES, no);
            /* nothing carried */
            for (let slot = 0; slot < 24; slot++) v.setUint8(SAVE.slots + slot, 0xff);
            state.fillSave?.(v);
        });
        put(info + BigInt(i.stageBits), STAGE_BITS_BYTES, v => {
            state.current.forEach(no => opened(v, 0, no));
            state.fillStage?.(v);
        });
        put(info + BigInt(i.saveTable), 1, v => v.setInt8(0, state.saveTable));
        put(info + BigInt(i.startStage), START_STAGE.bytes, v => {
            text(v, START_STAGE.name, state.stage);
            v.setInt8(START_STAGE.layer, state.layer);
        });
        put(info + BigInt(i.player), 8, v => v.setBigUint64(0, state.link ? ACTOR : 0n, true));
        put(BASE + BigInt(g.stayRoom), 1, v => v.setInt8(0, state.stayRoom));
        put(BASE + BigInt(g.frames), 4, () => undefined);
        const { link, mode } = state;
        if (link)
            put(ACTOR, o.bytes, v => {
                v.setInt16(o.name, link.name, true);
                [link.x, link.y, link.z].forEach((n, k) => v.setFloat32(o.pos + 4 * k, n, true));
                v.setInt16(o.shapeAngleY, link.angleY, true);
                v.setInt8(o.room, link.room);
            });
        const at = BASE + BigInt(g.gameMode);
        const isShort = mode.length < 16;
        put(at, 0x20, v => {
            if (build.strings === 'msvc') {
                v.setBigUint64(0x10, BigInt(mode.length), true);
                v.setBigUint64(0x18, isShort ? 15n : 31n, true);
                if (isShort) text(v, 0, mode);
                else v.setBigUint64(0, HEAP, true);
            } else {
                v.setBigUint64(0x08, BigInt(mode.length), true);
                v.setBigUint64(0, isShort ? at + 0x10n : HEAP, true);
                if (isShort) text(v, 0x10, mode);
            }
        });
        put(HEAP, 256, v => text(v, 0, mode));
        this.memory = {
            buildId,
            commandLine: [],
            moduleBase: BASE,
            read: (address, bytes) => {
                this.reads.push({ at: address, bytes });
                if (address === this.blocked) return null;
                const region = this.regions.get(address);
                if (!this.isListed(address)) return null;
                if (!region || bytes > region.length) return null;
                if (address === BASE + BigInt(g.frames)) {
                    this.frame += this.frameSteps.shift() ?? 0;
                    new DataView(region.buffer).setUint32(0, this.frame, true);
                }
                return new Bytes(region.slice(0, bytes));
            },
            isValidRange: address => this.regions.has(address) && this.isListed(address),
            resolveSymbol: () => null,
            refreshMappings: () => {
                this.isHeapListed = true;
            },
        };
    }

    private isListed(address: bigint): boolean {
        return this.isHeapListed || (address !== ACTOR && address !== HEAP);
    }
}
