/*! Derived from TwilitRealm/dusklight (CC0-1.0): GameModeManager's current mode and the two modes that leave the items where they are (src/dusk/mods/game_mode) */
import type { GameMemory } from '@mabelguide/sdk/plugin';
import type { Items } from '../state.js';
import type { StringLayout } from './builds.js';

/* the port's own modes: the story as it was, and the same against the clock */
const UNSHUFFLED: ReadonlySet<string> = new Set(['vanilla', 'vanilla_speedrun']);
/* a mode's id is a word or a mod's name: longer, and it is not one */
const MAX_ID_BYTES = 128;

/* where each library keeps a string's pointer, its length, and the text while it is short */
const LAYOUTS = {
    'libstdc++': { pointer: 0x00, size: 0x08, inside: 0x10, bytes: 0x20 },
    msvc: { pointer: 0x00, size: 0x10, inside: 0x00, bytes: 0x20 },
} as const;
const MSVC_CAPACITY = 0x18;
const MSVC_INSIDE_MAX = 15n;

/** A std::string of the game's: null when it can't be read, undefined when what's there is none. */
export function readString(
    memory: Pick<GameMemory, 'read' | 'isValidRange'>,
    at: bigint,
    library: StringLayout,
): string | null | undefined {
    const layout = LAYOUTS[library];
    const head = memory.read(at, layout.bytes);
    if (!head) return null;
    const size = head.readBigUInt64LE(layout.size);
    if (size > BigInt(MAX_ID_BYTES)) return undefined;
    const length = Number(size);
    if (length === 0) return '';
    const pointer = head.readBigUInt64LE(layout.pointer);
    const isInside =
        library === 'msvc'
            ? head.readBigUInt64LE(MSVC_CAPACITY) <= MSVC_INSIDE_MAX
            : pointer === at + BigInt(layout.inside);
    if (isInside) return head.toString('latin1', layout.inside, layout.inside + length);
    if (!memory.isValidRange(pointer, length)) return undefined;
    return memory.read(pointer, length)?.toString('latin1', 0, length) ?? null;
}

/** Whether the items are where the game put them. Any mode but the port's own two may move them, and
 * with no mode set yet nothing says; null when memory can't be read. */
export function readItems(
    memory: Pick<GameMemory, 'read' | 'isValidRange'>,
    at: bigint,
    library: StringLayout,
): Items | null {
    const mode = readString(memory, at, library);
    if (mode === null) return null;
    if (mode === undefined || mode === '') return 'unknown';
    return UNSHUFFLED.has(mode) ? 'vanilla' : 'randomizer';
}
