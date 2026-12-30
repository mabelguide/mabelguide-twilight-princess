import { readFileSync } from 'node:fs';
import { GameManifestSchema } from '@mabelguide/sdk';
import { expect, it } from 'vitest';
import { GAME_ID } from './game-id.js';
import { findExitPlace, findPlace, MENUS, PLACES } from './places.js';

/* without this file the app has no map of a game to show, however many were built */
it('TP-03: names every place for the app, once each, before its map is built', () => {
    const file = new URL(`../registry/games/${GAME_ID}/manifest.json`, import.meta.url);
    const { gameId, locations } = GameManifestSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
    expect(gameId).toBe(GAME_ID);
    const names = Object.fromEntries(Object.entries(locations).map(([id, l]) => [id, l.name]));
    expect(names).toEqual(Object.fromEntries([MENUS, ...PLACES].map(p => [p.id, p.name])));
    expect(Object.keys(names)).toHaveLength(PLACES.length + 1);
});

it('finds a place by its stage, or by its room where a stage holds several', () => {
    expect(findPlace('F_SP121', 3)?.name).toBe('Hyrule Field');
    expect(findPlace('R_SP01', 0)?.name).toBe("Bo's House");
    expect(findPlace('R_SP01', 7)?.name).toBe("Link's House");
    expect(findPlace('R_SP01', 3)).toBeUndefined();
    /* an exit with no room of its own is known by a stage that is one place, not by one of many */
    expect(findExitPlace('F_SP121', -1)?.name).toBe('Hyrule Field');
    expect(findExitPlace('R_SP01', -1)).toBeUndefined();
});

it('names no one who waits in a room, in a place a player reads before going there', () => {
    /* the names of the game's own chests-and-bosses list say who: the list here says what room */
    for (const p of PLACES.filter(p => /^D_MN\d\d[A-D]$/.test(p.stage)))
        expect(p.name).toMatch(/, ((first |second )?miniboss's room|boss's rooms?|throne room|outside|last battle)$/);
});
