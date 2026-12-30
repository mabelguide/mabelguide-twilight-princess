import { describe, expect, it } from 'vitest';
import { FakeDusklight, LINUX_204, PLAYING, type FakeState } from '../dusklight/fake-game.fixtures.js';
import { dusklightSource } from '../dusklight/source.js';
import { FakeGameCube } from './fake-game.fixtures.js';
import { gamecubeSource } from './source.js';

const poll = (game: FakeGameCube) => gamecubeSource.createSession(game.memory)?.poll();
const phase = (change: Partial<FakeState>) => {
    const state = poll(new FakeGameCube({ ...PLAYING, ...change }));
    expect(state).not.toBeNull();
    return state?.phase;
};

describe('TP-26: reading the US disc in an emulator', () => {
    it('gives the place, Link, his hearts and rupees, and says the items are where the game put them', () => {
        expect(poll(new FakeGameCube())).toMatchObject({
            phase: 'in_stage',
            locationId: 'forest-temple',
            position: { x: 100, y: 20, z: -300, headingDeg: 90, roomId: 4 },
            counters: { hearts: 2.75, heartsMax: 3, rupees: 12 },
            variant: 'vanilla',
        });
    });

    it('gives the very state the PC port gives for the same game', () => {
        const state = { ...PLAYING, current: [3, 40] };
        const ported = dusklightSource.createSession(new FakeDusklight(LINUX_204, state).memory)?.poll();
        const { provenance: _, ...rest } = ported!;
        expect(poll(new FakeGameCube(state))).toMatchObject(rest);
        expect(rest.flagSets?.chests).not.toEqual([]);
    });

    it('never reads another disc', () => {
        const game = new FakeGameCube(PLAYING, 'GZ2P01.00');
        expect(gamecubeSource.createSession(game.memory)).toBeNull();
        expect(game.reads).toEqual([]);
    });

    it('drops the sample when any one read fails, whichever it is, and reads whole again after', () => {
        const game = new FakeGameCube();
        expect(poll(game)).not.toBeNull();
        const addresses = new Set(game.reads);
        expect(addresses.size).toBe(8);
        for (const at of addresses) {
            game.blocked = at;
            game.reads.length = 0;
            expect(poll(game), at.toString(16)).toBeNull();
            expect(game.reads).toContain(at);
        }
        game.blocked = undefined;
        expect(poll(game)).not.toBeNull();
    });

    it('reads again when a frame passed under it, and gives nothing when one always does', () => {
        const game = new FakeGameCube();
        game.frameSteps = [0, 1];
        expect(poll(game)).not.toBeNull();
        game.frameSteps = Array.from({ length: 50 }, () => 1);
        expect(poll(game)).toBeNull();
    });

    it('is not play on the title, at power-on, or while a stage loads', () => {
        expect(phase({ stage: 'F_SP102', layer: 10, stayRoom: 0, link: { ...PLAYING.link!, room: 0 } })).toBe('title');
        expect(phase({ stage: 'F_SP102', layer: 0, stayRoom: 0, link: { ...PLAYING.link!, room: 0 } })).toBe('in_stage');
        expect(phase({ stage: '', link: null })).toBe('loading');
        expect(phase({ link: null })).toBe('loading');
        expect(phase({ stayRoom: 5 })).toBe('loading');
    });
});
