import type { GameState } from '@mabelguide/sdk';
import { FakeDusklight, LINUX_204, PLAYING, type FakeState } from '../dusklight/fake-game.fixtures.js';
import { dusklightSource } from '../dusklight/source.js';
import { NO_ITEM, SLOTS } from '../items.js';
import { NO_TABLE, SAVE, STAGE_BITS, STAGE_BITS_BYTES } from '../save-block.js';
import { MOMENTS } from './play.fixtures.js';

/* The state after any moment of the story, from what the game writes there: a made-up game is given the writes and read. */

const setBit = (v: DataView, at: number, mask: number, isOn: boolean): void =>
    v.setUint8(at, isOn ? v.getUint8(at) | mask : v.getUint8(at) & ~mask);
/* bit n of the game's big-endian words */
const setWordBit = (v: DataView, at: number, n: number, isOn: boolean): void =>
    setBit(v, at + (n >> 5) * 4 + (3 - ((n & 31) >> 3)), 1 << (n & 7), isOn);

const SLOT_OF = new Map([...SLOTS].flatMap(([slot, holds]) => Object.keys(holds).map(no => [Number(no), slot] as const)));
const FIRST_CLAW_SLOT = 9;
const PAIR_OF_CLAWS = 0x47;
/* what is got goes into its slot too, and the pair of claws takes the first one's place (d_item.cpp) */
function carry(v: DataView, no: number): void {
    const slot = SLOT_OF.get(no);
    if (slot !== undefined) v.setUint8(SAVE.slots + slot, no);
    if (no === PAIR_OF_CLAWS) v.setUint8(SAVE.slots + FIRST_CLAW_SLOT, NO_ITEM);
}

/** One thing the game writes, as play.fixtures.ts names it. */
export function write(v: DataView, what: string): void {
    const isOn = !what.startsWith('-');
    const word = isOn ? what : what.slice(1);
    const [kind, rest] = [word[0], word.slice(1)];
    const [a = 0, b = 0] = rest.split('.').map(Number);
    const dungeon = SAVE.stageBits + a * STAGE_BITS_BYTES + STAGE_BITS.dungeonItems;
    switch (kind ?? '') {
        case 'e': return setBit(v, SAVE.events + (parseInt(rest, 16) >> 8), parseInt(rest, 16) & 0xff, isOn);
        case 'i': {
            if (isOn) carry(v, parseInt(rest, 16));
            return setWordBit(v, SAVE.gotItems, parseInt(rest, 16), isOn);
        }
        case 'r': return setWordBit(v, SAVE.visited + a * 8, b, isOn);
        case 'c': return setWordBit(v, SAVE.stageBits + a * STAGE_BITS_BYTES + STAGE_BITS.tbox, b, isOn);
        case 'w': return setWordBit(v, SAVE.stageBits + a * STAGE_BITS_BYTES + STAGE_BITS.switches, b, isOn);
        case 'k': return setBit(v, dungeon, 1 << 2, isOn);
        case 'b': return setBit(v, dungeon, 1 << 3, isOn);
        case 'f': return setBit(v, SAVE.fusedShadows, 1 << a, isOn);
        case 'm': return setBit(v, SAVE.mirrorShards, 1 << a, isOn);
        case 's': {
            const [slot = '', item = ''] = rest.split('=');
            return v.setUint8(SAVE.slots + Number(slot), parseInt(item, 16));
        }
        default: throw new Error(`the list has a write of no kind: ${what}`);
    }
}

export const read = (change: Partial<FakeState>): GameState => {
    const game = new FakeDusklight(LINUX_204, { ...PLAYING, saveTable: NO_TABLE, ...change });
    const state = dusklightSource.createSession(game.memory)?.poll();
    if (!state) throw new Error('the made-up game was not read');
    return state;
};
export const writesOf = (id: string): string[] => {
    const row = MOMENTS.find(([step]) => step === id);
    if (!row) throw new Error(`the list has no ${id}`);
    return row[1].split(' ');
};
export const afterWrites = (writes: readonly string[]): GameState =>
    read({ fillSave: v => writes.forEach(w => write(v, w)) });
/** The save once these steps are played, in this order. */
export const played = (ids: readonly string[]): GameState => afterWrites(ids.flatMap(writesOf));
