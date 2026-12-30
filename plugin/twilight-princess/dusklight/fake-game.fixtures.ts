import { Bytes } from '@mabelguide/sdk';
import type { GameMemory } from '@mabelguide/sdk/plugin';
import { PLAY, putSave, putStageBits, putStartStage, putText, type FakePlay } from '../game-bytes.fixtures.js';
import { SAVE_BYTES, STAGE_BITS_BYTES } from '../save-block.js';
import { START_STAGE } from '../sample.js';
import { DUSKLIGHT_BUILDS } from './builds.js';

/* A running Dusklight, made up: the few places the source reads, laid out by the build's table. */

export const LINUX_204 = 'aad0366a4f5b2e630730914b1a348b73fa589ea2';
export const WINDOWS_204 = '89decd93e862844eb28a88d4f33c56a3';

export interface FakeState extends FakePlay {
    /** the port's own game mode, which no console game has */
    mode: string;
}

export const PLAYING: FakeState = { ...PLAY, mode: 'vanilla' };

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
        put(info + BigInt(i.save), SAVE_BYTES, v => putSave(v, state));
        put(info + BigInt(i.stageBits), STAGE_BITS_BYTES, v => putStageBits(v, state));
        put(info + BigInt(i.saveTable), 1, v => v.setInt8(0, state.saveTable));
        put(info + BigInt(i.startStage), START_STAGE.bytes, v => putStartStage(v, state));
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
                if (isShort) putText(v, 0, mode);
                else v.setBigUint64(0, HEAP, true);
            } else {
                v.setBigUint64(0x08, BigInt(mode.length), true);
                v.setBigUint64(0, isShort ? at + 0x10n : HEAP, true);
                if (isShort) putText(v, 0x10, mode);
            }
        });
        put(HEAP, 256, v => putText(v, 0, mode));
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
