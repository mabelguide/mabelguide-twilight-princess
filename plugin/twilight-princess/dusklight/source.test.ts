import { describe, expect, it } from 'vitest';
import { dusklightSource } from './source.js';
import { DUSKLIGHT_BUILDS } from './builds.js';
import { FakeDusklight, LINUX_204, PLAYING, WINDOWS_204, type FakeState } from './fake-game.fixtures.js';

const poll = (game: FakeDusklight) => dusklightSource.createSession(game.memory)?.poll();
const variantOf = (mode: string, build: string) =>
    poll(new FakeDusklight(build, { ...PLAYING, mode }))?.variant;

describe('reading a running Dusklight', () => {
    it.each([...DUSKLIGHT_BUILDS.keys()])('TP-01: %s: the place, Link, his hearts and rupees', id => {
        expect(poll(new FakeDusklight(id))).toMatchObject({
            phase: 'in_stage',
            locationId: 'forest-temple',
            position: { x: 100, y: 20, z: -300, headingDeg: 90, roomId: 4 },
            counters: { hearts: 2.75, heartsMax: 3, rupees: 12 },
            variant: 'vanilla',
        });
    });

    it('TP-01: a release not in the table is never read', () => {
        const game = new FakeDusklight('00'.repeat(20));
        expect(dusklightSource.createSession(game.memory)).toBeNull();
        expect(game.reads).toEqual([]);
    });

    it('drops the sample when any one read fails, whichever it is, and reads whole again after', () => {
        for (const id of [LINUX_204, WINDOWS_204]) {
            const whole = new FakeDusklight(id, { ...PLAYING, mode: 'a.mod.with-a-long-name' });
            expect(poll(whole)).not.toBeNull();
            const addresses = new Set(whole.reads.map(r => r.at));
            expect(addresses.size).toBeGreaterThan(8);
            for (const at of addresses) {
                whole.blocked = at;
                whole.reads.length = 0;
                expect(poll(whole), at.toString(16)).toBeNull();
                expect(whole.reads.some(r => r.at === at)).toBe(true);
            }
            whole.blocked = undefined;
            expect(poll(whole)).not.toBeNull();
        }
    });

    it('reads again when a frame passed under it, and gives nothing when one always does', () => {
        const game = new FakeDusklight(LINUX_204);
        game.frameSteps = [0, 1];
        expect(poll(game)).not.toBeNull();
        game.frameSteps = Array.from({ length: 50 }, () => 1);
        expect(poll(game)).toBeNull();
    });

    it.each([LINUX_204, WINDOWS_204])('TP-05: %s: says whether the items were moved', id => {
        expect(variantOf('vanilla', id)).toBe('vanilla');
        expect(variantOf('vanilla_speedrun', id)).toBe('vanilla');
        expect(variantOf('randomizer', id)).toBe('randomizer');
        /* any mod's mode may move them, a long name's too, held elsewhere in memory */
        expect(variantOf('someone.elses-long-mode', id)).toBe('randomizer');
        expect(variantOf('', id)).toBe('unknown');
        expect(variantOf('x'.repeat(200), id)).toBe('unknown');
    });
});

it('TP-01: reads Link and the mode from a heap the game mapped after the app attached', () => {
    const state = poll(new FakeDusklight(LINUX_204, { ...PLAYING, mode: 'vanilla_speedrun' }));
    expect(state).toMatchObject({ phase: 'in_stage', position: { roomId: PLAYING.link!.room } });
});

describe('TP-02: what is not play', () => {
    const phase = (change: Partial<FakeState>) => {
        const state = poll(new FakeDusklight(LINUX_204, { ...PLAYING, ...change }));
        expect(state).not.toBeNull();
        if (state?.phase !== 'in_stage') {
            expect(state).toMatchObject({ locationId: 'menus', position: null });
            expect(state?.counters).toBeUndefined();
        }
        return state?.phase;
    };
    it("is the title's scene, with or without a Link in it: the launcher and the file select lie over it", () => {
        expect(phase({ stage: 'F_SP102', layer: 10, stayRoom: 0, link: { ...PLAYING.link!, room: 0 } })).toBe('title');
        expect(phase({ stage: 'F_SP102', layer: 10, link: null })).toBe('title');
        expect(phase({ stage: 'S_MV000', link: null })).toBe('title');
    });
    it('is not the same bridge when it is played', () => {
        expect(phase({ stage: 'F_SP102', layer: 0, stayRoom: 0, link: { ...PLAYING.link!, room: 0 } })).toBe('in_stage');
    });
    it('is a stage still loading', () => {
        expect(phase({ stage: '', link: null })).toBe('loading');
        expect(phase({ link: null })).toBe('loading');
        expect(phase({ stayRoom: -1 })).toBe('loading');
        expect(phase({ stayRoom: 5 })).toBe('loading');
        expect(phase({ link: { ...PLAYING.link!, name: 1 } })).toBe('loading');
    });
});

it('stops on a stage no place has, naming it', () => {
    const lost = new FakeDusklight(LINUX_204, { ...PLAYING, stage: 'T_JOLN' });
    expect(() => poll(lost)).toThrow('stage "T_JOLN" room 4 is in no place');
});
