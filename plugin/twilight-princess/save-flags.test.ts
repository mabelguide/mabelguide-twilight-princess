import { evaluate, type GameState } from '@mabelguide/sdk';
import { expect, it } from 'vitest';
import { FakeDusklight, LINUX_204, PLAYING } from './dusklight/fake-game.fixtures.js';
import { dusklightSource } from './dusklight/source.js';
import { chestOpened } from './save-flags.js';

const stateWith = (saved: Array<[number, number]>, current: number[], saveTable = 16): GameState => {
    const game = new FakeDusklight(LINUX_204, { ...PLAYING, saved, current, saveTable });
    const state = dusklightSource.createSession(game.memory)?.poll();
    if (!state) throw new Error('no state');
    return state;
};
const opened = (state: GameState): string[] => {
    const all: string[] = [];
    for (let table = 0; table < 32; table++)
        for (let no = 0; no < 64; no++) if (evaluate(chestOpened(table, no), state) === 'met') all.push(`${table}/${no}`);
    return all;
};

it('TP-04: a chest is opened by its own bit, in every table, first and last', () => {
    expect(opened(stateWith([[0, 0], [3, 31], [3, 32], [31, 63]], []))).toEqual(['0/0', '3/31', '3/32', '31/63']);
});

it("TP-04: the table of the stage Link is in is the stage's own copy, not the save's older one", () => {
    expect(opened(stateWith([[16, 1], [5, 2]], [7, 40]))).toEqual(['5/2', '16/7', '16/40']);
});

it("goes by the save alone while no stage has a table, and stops on a number that is none", () => {
    expect(opened(stateWith([[16, 1]], [7], -1))).toEqual(['16/1']);
    expect(() => stateWith([], [], 32)).toThrow('save table 32');
    expect(() => chestOpened(32, 0)).toThrow('no save table 32');
    expect(() => chestOpened(0, 64)).toThrow('no chest bit 64');
});
