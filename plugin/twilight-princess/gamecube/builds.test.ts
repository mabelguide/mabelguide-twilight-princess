import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findLocalEnv } from '../../../tools/local-env.mjs';
import { probeLayout } from '../../../tools/probes/tp-probe.mjs';
import { EVENT_BYTES, SAVE, SAVE_BYTES, STAGE_BITS, STAGE_BITS_BYTES, VISITED_BYTES } from '../save-block.js';
import { START_STAGE } from '../sample.js';
import { LINK_PROCESS } from '../state.js';
import { ACTOR, GAME_INFO, GLOBALS, US_DISC } from './builds.js';

/*
 * The table against tools/probes/tp-probe.mjs's saved output: `offsetof` for the console's own
 * processor over the decomp's headers, and the globals of its symbol file.
 */
const layout = readFileSync(new URL('./fixtures/layout-GZ2E01.txt', import.meta.url), 'utf8');
const row = (key: string): number[] => {
    const found = layout.split('\n').filter(l => l.startsWith(`${key} `));
    expect(found, key).toHaveLength(1);
    return found[0]!.slice(key.length + 1).split(' ').map(Number);
};
const at = (key: string): number => row(key)[0]!;
const fieldsAt = (prefix: string, fields: object) =>
    Object.fromEntries(Object.keys(fields).map(name => [name, at(`off ${prefix}${name}`)]));

describe('TP-26: what the US disc keeps where', () => {
    it('is the program the symbols are of, laid out as the game is: the whole struct is as big as its global', () => {
        expect(layout.split('\n')[0]).toBe('program GZ2E01 4997d93b9692620c40e90374a0f1dbf0e4889395');
        expect(row('global gameInfo')[1]).toBe(at('size dComIfG_inf_c'));
    });

    it('has each global and field where the probe puts it', () => {
        expect(GLOBALS).toEqual({
            gameInfo: at('global gameInfo'),
            stayRoom: at('global stayRoom'),
            frames: at('global frames'),
        });
        expect(GAME_INFO).toEqual(fieldsAt('', GAME_INFO));
        const { bytes, ...fields } = ACTOR;
        expect(fields).toEqual(fieldsAt('actor.', fields));
        expect(bytes).toBeGreaterThanOrEqual(Math.max(...Object.values(fields)) + 2);
        expect(START_STAGE).toMatchObject({ name: at('off startStage.name'), layer: at('off startStage.layer') });
        expect(START_STAGE.bytes).toBe(START_STAGE.layer + 1);
        expect(START_STAGE.bytes).toBeLessThanOrEqual(at('size dStage_startStage_c'));
        expect(LINK_PROCESS).toBe(at('const ALINK'));
    });

    it('has the same save as the PC port', () => {
        expect(SAVE).toEqual(fieldsAt('save.', SAVE));
        expect(STAGE_BITS).toEqual(fieldsAt('memBit.', STAGE_BITS));
        expect([SAVE_BYTES, STAGE_BITS_BYTES, VISITED_BYTES, EVENT_BYTES]).toEqual(
            ['dSv_save_c', 'dSv_memory_c', 'dSv_memory2_c', 'dSv_event_c'].map(s => at(`size ${s}`)),
        );
    });

    /* without the sha1 a shuffled disc, which keeps the id, would be read and called the original */
    it('is pinned by its whole image', () => {
        const manifest = readFileSync(new URL('../../manifest.json', import.meta.url), 'utf8');
        expect(manifest).toMatch(new RegExp(`"id": "${US_DISC}",\\s+"name": "[^"]+",\\s+"kind": "image",\\s+"sha1": "[0-9a-f]{40}"`));
    });

    it.each(['manifest.json', 'support.json'])('is the one image %s names', file => {
        const text = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
        expect(text.match(/(?<="id": ")GZ2[^"]*/g)).toEqual([US_DISC]);
    });
});

/* a clang run over the game's headers: seconds, with room for a loaded machine */
const PROBE_TIMEOUT_MS = 60_000;
it.runIf(findLocalEnv('TP_DECOMP') && findLocalEnv('TP_CLANG'))(
    'TP-26: the saved output is what the probe prints',
    () => expect(probeLayout()).toBe(layout),
    PROBE_TIMEOUT_MS,
);
