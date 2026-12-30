import { describe, expect, it } from 'vitest';
import { FakeDusklight, LINUX_204, PLAYING } from '../dusklight/fake-game.fixtures.js';
import { dusklightSource } from '../dusklight/source.js';
import { PLAY, type FakePlay } from '../game-bytes.fixtures.js';
import { SAVE } from '../save-block.js';
import { FakeGameCube } from './fake-game.fixtures.js';
import { gamecubeSource } from './source.js';

const poll = (game: FakeGameCube) => gamecubeSource.createSession(game.memory)?.poll();
const phase = (change: Partial<FakePlay>) => {
    const state = poll(new FakeGameCube({ ...PLAY, ...change }));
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

    /* every byte past the hearts and rupees set, each unlike its neighbours, so a field read from
     * elsewhere on one of the two shows */
    const busy = (from: number) => (view: DataView): void => {
        for (let i = from; i < view.byteLength; i++) view.setUint8(i, (i * 37 + (i >> 8) * 11 + 5) & 0xff);
    };
    const chestsOf = (play: FakePlay) => poll(new FakeGameCube(play))?.flagSets?.chests;

    it.each<[string, Partial<FakePlay>]>([
        ['chests of one word, of other stages too', { current: [3, 5, 40], saved: [[2, 7], [2, 9]] }],
        ['a save with something everywhere', { fillSave: busy(SAVE.maxOil), fillStage: busy(0) }],
    ])('gives the very state the PC port gives for the same game: %s', (_, change) => {
        const ported = dusklightSource.createSession(new FakeDusklight(LINUX_204, { ...PLAYING, ...change }).memory)?.poll();
        const here = poll(new FakeGameCube({ ...PLAY, ...change }));
        const { provenance: _p, ...rest } = ported!;
        const { provenance: _h, ...mine } = here!;
        expect({ ...mine, capturedAt: 0 }).toEqual({ ...rest, capturedAt: 0 });
        expect(chestsOf({ ...PLAY, ...change })).not.toEqual(chestsOf(PLAY));
    });

    it('keeps every chest of a word', () => {
        const bits = (chestsOf({ ...PLAY, current: [3, 5, 40] }) ?? []).filter(b => b !== 0);
        expect(bits).toEqual([(1 << 3) | (1 << 5), 1 << 0]);
    });

    it('never reads another disc', () => {
        const game = new FakeGameCube(PLAY, 'GZ2P01.00');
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
        expect(phase({ stage: 'F_SP102', layer: 10, stayRoom: 0, link: { ...PLAY.link!, room: 0 } })).toBe('title');
        expect(phase({ stage: 'F_SP102', layer: 0, stayRoom: 0, link: { ...PLAY.link!, room: 0 } })).toBe('in_stage');
        expect(phase({ stage: '', link: null })).toBe('loading');
        expect(phase({ link: null })).toBe('loading');
        expect(phase({ stayRoom: 5 })).toBe('loading');
    });
});
