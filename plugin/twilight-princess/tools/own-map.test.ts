import { describe, expect, it } from 'vitest';
import { chunkFile, fili, ownMapFile } from '../fixtures/fake-stage.js';
import { cutterTo, parseOwnMap } from './own-map.js';
import type { Triangle } from './raster.js';

const area = (t: Triangle): number => {
    const [a, b, c] = t;
    return Math.abs((b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z)) / 2;
};
const total = (ts: readonly Triangle[]): number => ts.reduce((sum, t) => sum + area(t), 0);
const at = (x: number, y: number, z: number) => ({ x, y, z });

describe("the game's own map of a room", () => {
    it('TP-08: a strip is its triangles, put back where the room is', () => {
        const file = ownMapFile([{ strip: [[0, 0], [100, 0], [0, 50], [100, 50]] }], [300, -3600]);
        expect(parseOwnMap(file)).toEqual([
            [[0, 0], [100, 0], [0, 50]],
            [[100, 0], [0, 50], [100, 50]],
        ]);
    });

    it("TP-08: what the map screen leaves out isn't ground", () => {
        const file = ownMapFile([
            { strip: [[0, 0], [9, 0], [0, 9]] },
            { strip: [[50, 50], [99, 50], [50, 99]], hidden: true },
        ]);
        expect(parseOwnMap(file)).toEqual([[[0, 0], [9, 0], [0, 9]]]);
    });

    it('refuses a turned room, and has nothing for a file without a map', () => {
        expect(() => parseOwnMap(ownMapFile([{ strip: [[0, 0], [9, 0], [0, 9]] }], [0, 0], 0x4000))).toThrow('turned');
        expect(parseOwnMap(chunkFile([fili(0, 0)]))).toEqual([]);
    });
});

describe('cutterTo', () => {
    /* a slope: its height is its x */
    const slope: Triangle = [at(0, 0, 0), at(0, 0, 100), at(100, 100, 0)];

    it('TP-08: keeps the part over the areas, at its own height, whichever way either is wound', () => {
        for (const strip of [
            [[0, 0], [50, 0], [0, 50]],
            [[0, 50], [50, 0], [0, 0]],
        ] as const) {
            const pieces = cutterTo([strip as never])(slope);
            expect(total(pieces)).toBeCloseTo(1250);
            for (const p of pieces.flat()) expect(p.y).toBeCloseTo(p.x);
        }
    });

    it('TP-08: cuts across an edge of the area, and leaves nothing outside it', () => {
        const cut = cutterTo([[[50, -500], [500, -500], [50, 500]]]);
        /* the corner past x = 50 */
        expect(total(cut(slope))).toBeCloseTo(1250);
        expect(cut([at(-10, 0, 0), at(-10, 0, 9), at(-20, 0, 0)])).toEqual([]);
        expect(cut([at(400, 0, 400), at(499, 0, 499), at(499, 0, 400)])).toEqual([]);
    });
});
