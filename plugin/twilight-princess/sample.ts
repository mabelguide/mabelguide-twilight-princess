/*! Derived from zeldaret/tp (CC0-1.0): dStage_startStage_c (d_stage.h) */
import type { Bytes } from '@mabelguide/sdk';
import { seqlockSample } from '@mabelguide/sdk/plugin';
import type { RawGame } from './state.js';

/* What reading the running game takes on every build. */

/** dStage_startStage_c, the stage asked for: the same on the console and in the PC port. */
export const START_STAGE = { name: 0x0, layer: 0xb, bytes: 0xc, nameBytes: 8 } as const;

/** A stage's name: at most 8 bytes, ended by a NUL when shorter. */
export function stageName(bytes: Bytes): string {
    const end = bytes.indexOf(0, START_STAGE.name);
    const most = START_STAGE.name + START_STAGE.nameBytes;
    return bytes.toString('latin1', START_STAGE.name, end < 0 || end > most ? most : end);
}

/**
 * One sample with no frame ending under it, or null when none could be had. The game counts a frame
 * once its logic is done (fpcM_Management, then cCt_Counter: f_ap_game.cpp), so a read inside one
 * frame's logic passes: a new room can come with where Link stood before it for one sample, which
 * stateOf takes for loading, and the next is whole.
 */
export function sampleGame(frames: () => number | null, readOnce: () => RawGame | null): RawGame | null {
    /* 'failed', not null, which would stop the retries: an actor freed under the read is gone
     * with its frame, and the next try is whole */
    const sampled = seqlockSample(frames, () => readOnce() ?? 'failed');
    return sampled === null || sampled.value === 'failed' ? null : sampled.value;
}
