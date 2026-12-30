import { isValidAssetOutput, type LocationMeta, type MapLandmark } from '@mabelguide/sdk';
import { describe, expect, it } from 'vitest';
import { inputFile } from '../../gamecube/fixtures/fake-disc.js';
import { exits, fakeDisc, fieldMaps, floor, ownMapFile, placed, stag, stageFiles } from '../fixtures/fake-stage.js';
import { chestOpened } from '../save-flags.js';
import { twilightPrincessExtractor } from './assets.js';
import { oneMarkADoor } from './pins.js';

/* A made-up disc: a dungeon of two floors, a field, and Castle Town's rooms on the same ground. */
const DOOR_BETWEEN = (0 << 13) | (1 << 19) | (5 << 25);
const doorOut = (exit: number) => (exit << 25) >>> 0;
const NO_EXIT = doorOut(0x3f);
const disc = fakeDisc([
    ...stageFiles(
        'D_MN05',
        {
            0: {
                floors: [0, 0],
                tris: [...floor(0, 0, 3000, 2000), ...floor(0, 0, 200, 200, 900)],
                chunks: [
                    placed('TRES', [
                        { name: 'tboxA0', params: 5 << 6, at: [500, 0, 500] },
                        { name: 'Drop', at: [600, 0, 600] },
                        { name: 'tboxEL0', at: [700, 0, 700] },
                    ]),
                    placed('TRE0', [{ name: 'tboxA0', params: 5 << 6, at: [520, 0, 500] }]),
                    placed('Door', [{ name: 'L5Bdoor', params: doorOut(1), at: [100, 0, 100] }]),
                    placed('SCOB', [
                        { name: 'scnChg', params: 0xff00, at: [1500, 0, 1900] },
                        { name: 'scnChg', params: 0x0301, at: [900, 0, 900] },
                        { name: 'scnChg', params: 0xff02, at: [1000, 0, 100] },
                    ]),
                    exits([['F_SP121', 6], ['D_MN05A', 50], ['T_JOLN', 0]]),
                ],
            },
            1: { floors: [0, 1], tris: [...floor(3000, 0, 5000, 2000), ...floor(3000, 0, 4000, 1000, 700)] },
        },
        [stag(16), placed('Door', [{ name: 'tadoor', params: DOOR_BETWEEN, at: [3000, 0, 1000] }])],
    ),
    ...stageFiles('F_SP121', {
        6: {
            tris: [...floor(0, 0, 5000, 5000), ...floor(6000, 0, 7000, 1000, -50, 1), ...floor(5000, 0, 5100, 100, 0, 2)],
            surfaces: [{}, { water: true }, { exit: 0 }],
            chunks: [
                exits([['D_MN05', 0], ['F_SP115', 0]]),
                /* a drop boxed all along its edge */
                placed('SCOB', [0, 1, 2, 3, 4].map(i => ({ name: 'scnChg', params: 1, at: [i * 1000, 0, 4000] }))),
            ],
        },
    }),
    ...stageFiles('F_SP116', {
        0: { tris: floor(0, 0, 2000, 2000), chunks: [
            exits([['F_SP116', 1], ['F_SP116', 0]]),
            placed('Door', [
                { name: 'kdoor', params: doorOut(0), at: [10, 0, 10] },
                { name: 'kdoor', params: doorOut(1), at: [1900, 0, 10] },
                { name: 'kdoor', params: NO_EXIT, at: [10, 0, 1900] },
            ]),
        ] },
        1: { tris: floor(0, 0, 2000, 2000) },
    }),
    /* the middle square is all ground; the north one is a street along its west side */
    fieldMaps({
        'f_sp116/room0': ownMapFile([{ strip: [[0, 0], [2000, 0], [0, 2000], [2000, 2000]] }]),
        'f_sp116/room1': ownMapFile([{ strip: [[0, 0], [400, 0], [0, 2000], [400, 2000]] }]),
    }),
]);
const file = inputFile('game.iso', disc);
const build = (place: string) => twilightPrincessExtractor().buildAsset(`map.${place}`, [file]);
function mapOf(place: string) {
    const location: LocationMeta | undefined = build(place).flatMap(o => (o.kind === 'location' ? [o.location] : []))[0];
    if (!location?.map) throw new Error('no map');
    return location.map.layers.map(l => ({
        ...l,
        pins: l.landmarks.filter(p => p.kind !== 'calibration').map(p => p.label).sort(),
    }));
}

describe("the maps from the player's disc", () => {
    it('TP-03: lists the places this disc has, and builds outputs the core takes', () => {
        const { assets, notes } = twilightPrincessExtractor().listAssets([file], 'folder');
        expect(assets.map(a => a.id)).toEqual(['map.hyrule-field', 'map.castle-town', 'map.forest-temple']);
        expect(notes).toContain('Item pictures: not on the disc');
        expect(notes).toContain('Ordon Ranch: no ground on the disc, so no map');
        for (const a of assets)
            for (const o of twilightPrincessExtractor().buildAsset(a.id, [file])) expect(isValidAssetOutput(o)).toBe(true);
    });

    it("TP-06: a dungeon has a map a floor, by its rooms' own floors, top first", () => {
        const [up, down] = mapOf('forest-temple');
        expect([up!.name, down!.name]).toEqual(['Forest Temple - 2F', 'Forest Temple - 1F']);
        /* room 0 reaches one floor only: its ledge at 900 is on it still */
        expect([up!.rooms, down!.rooms]).toEqual([[1], [0, 1]]);
        expect(up!.yRange![0]).toBe(down!.yRange![1]);
        expect(up!.affine).toEqual(down!.affine);
    });

    it('TP-04: a chest is one pin, ticked by its bit, and says nothing of what it holds', () => {
        const chests = mapOf('forest-temple').flatMap(l => l.landmarks).filter(p => p.category === 'chests');
        expect(chests).toEqual([
            {
                id: 'chest_16_5',
                label: 'Chest',
                world: [500, 0, 500],
                kind: 'poi',
                category: 'chests',
                collectedBy: chestOpened(16, 5),
                area: 'forest-temple',
            },
        ]);
    });

    it('TP-07: doors and ways out are marked, a way out by where it goes, and a test stage or a fall is none', () => {
        const [, ground] = mapOf('forest-temple');
        /* the boss's door is there twice, and one of them drawn: the step's own while it is Next */
        expect(ground!.pins).toEqual(['Boss’s door', 'Chest', 'Door', "To Forest Temple, boss's room", 'To Hyrule Field']);
        expect(ground!.landmarks.find(p => p.label === 'To Hyrule Field')?.opensPlace).toBe('hyrule-field');
    });

    it('TP-07: a door both its rooms list a step apart has one mark; doors further apart keep theirs', () => {
        const door = (id: string, x: number, more: Partial<MapLandmark> = {}): MapLandmark => ({
            id, label: 'Door', world: [x, 0, 0], kind: 'poi', category: 'doors', ...more,
        });
        const [here, there, far] = [door('a', 0), door('b', 110), door('c', 400)];
        const boss = door('d', 20, { label: 'Boss door' });
        const next = door('e', 20, { label: 'Boss’s door', goal: { locationId: 'x', pinId: 'e' } });
        const chest = door('f', 0, { category: 'chests' });
        expect(oneMarkADoor([here, there, far, boss, next, chest]).map(p => p.id)).toEqual(['a', 'c', 'd', 'e', 'f']);
    });

    it('TP-07: ground marked with an exit is a way out, and a long drop is one pin at its middle', () => {
        const [field] = mapOf('hyrule-field');
        expect(field!.pins).toEqual(['To Forest Temple', 'To Lake Hylia']);
        expect(field!.landmarks.find(p => p.label === 'To Lake Hylia')?.world).toEqual([2000, 0, 4000]);
    });

    it('TP-06: rooms loaded apart on the same ground get a map each, and a way between them is named', () => {
        const [central, north] = mapOf('castle-town');
        expect([central!.name, north!.name]).toEqual(['Castle Town - Central', 'Castle Town - North']);
        expect([central!.rooms, north!.rooms]).toEqual([[0], [1]]);
        expect(central!.pins).toEqual(['Door', 'Door', 'To North']);
    });

    it("TP-08: a town's ground is cut to the game's own map of it", () => {
        const drawn = build('castle-town').flatMap(o => (o.kind === 'floorplan' ? [o] : []));
        const width = (id: string) => {
            const ground = drawn.find(o => o.id === id)?.drawing.layers.find(l => l.ground && l.fill);
            const us = (ground?.paths.join('').match(/[\d.]+(?=,)/g) ?? []).map(Number);
            return Math.max(...us) - Math.min(...us);
        };
        /* both are framed on their own 2000-deep ground, so their widths compare */
        expect(width('castle-town.1') / width('castle-town.0')).toBeCloseTo(0.2, 1);
    });

    it('says which disc it wants, when this is another or none', () => {
        const list = (f: Parameters<typeof inputFile>) => twilightPrincessExtractor().listAssets([inputFile(...f)], 'folder');
        expect(list(['game.iso', fakeDisc([], 'GZ2P01.00')])).toMatchObject({ assets: [], notes: [expect.stringContaining('GZ2P01.00')] });
        expect(list(['notes.txt', disc]).notes).toEqual(['no GameCube disc image of Twilight Princess (.iso) here']);
        expect(() => build('ordon-ranch')).toThrow();
        expect(() => twilightPrincessExtractor().buildAsset('map.nowhere', [file])).toThrow('nothing to build is called map.nowhere');
    });
});
