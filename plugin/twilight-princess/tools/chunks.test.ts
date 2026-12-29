import { describe, expect, it } from 'vitest';
import { chunkFile, exits, fili, placed, stag } from '../fixtures/fake-stage.js';
import { floorBottom, floorOf, parseActors, parseExits, parseFloorSpan, parseStage } from './chunks.js';

describe("a room's lists", () => {
    it('gives the actors of the base list and of every story layer', () => {
        const file = chunkFile([
            placed('TRES', [{ name: 'tboxA0', params: 0x40, at: [1, 2, 3] }]),
            placed('TREe', [{ name: 'tboxB0', at: [4, 5, 6] }]),
            placed('Door', [{ name: 'kdoor', at: [7, 8, 9] }, { name: 'ddoor', at: [0, 0, 0] }]),
        ]);
        expect(parseActors(file, ['TRES']).map(a => [a.name, a.layer])).toEqual([['tboxA0', ''], ['tboxB0', 'e']]);
        /* a door is four bytes longer than a chest: the second is read where it starts */
        expect(parseActors(file, ['DOOR']).map(a => [a.name, a.x])).toEqual([['kdoor', 7], ['ddoor', 0]]);
        expect(parseActors(file, ['SCOB'])).toEqual([]);
    });

    it('gives the exits, a room of none as -1', () => {
        const file = chunkFile([exits([['F_SP121', 3], ['OPENING', -1]])]);
        expect(parseExits(file)).toEqual([{ stage: 'F_SP121', room: 3 }, { stage: 'OPENING', room: -1 }]);
    });

    it('refuses entries that run off the file, and a file with no settings', () => {
        const cut = chunkFile([exits([['F_SP121', 3]])]).slice(0, -4);
        expect(() => parseExits(cut)).toThrow('run off the file');
        expect(() => parseStage(chunkFile([]))).toThrow('no settings');
    });
});

describe("a dungeon's floors", () => {
    const stage = parseStage(chunkFile([stag(17, 600, 100, 50)]));
    it('start between the heights the game keeps a floor to', () => {
        expect(stage).toEqual({ saveTable: 17, floorHeight: 600, floorStart: 325 });
        expect([324, 325, 924, 925, -276].map(y => floorOf(stage, y))).toEqual([0, 1, 1, 2, -1]);
        expect(floorBottom(stage, 1)).toBe(325);
        expect(floorOf(stage, floorBottom(stage, 3))).toBe(3);
    });
    it("a room's come from its own file, basements below zero", () => {
        expect(parseFloorSpan(chunkFile([fili(-2, 1)]))).toEqual({ lowest: -2, highest: 1 });
        expect(parseFloorSpan(chunkFile([]))).toBeUndefined();
        expect(() => parseFloorSpan(chunkFile([fili(2, 1)]))).toThrow('lowest floor is over');
    });
});
