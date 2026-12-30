import type { MapLandmark } from '@mabelguide/sdk';
import { describe, expect, it } from 'vitest';
import { placeNamed } from '../story/step.js';
import type { ActorList, PlacedActor } from './chunks.js';
import { VANILLA } from '../side/row.js';
import { isNext, STORY } from '../story/walkthrough.js';
import { withGoals, type GoalRoom } from './goal-pins.js';

const actor = (name: string, x: number, layer = '', list: ActorList = 'ACTR'): PlacedActor => ({
    name, list, layer, params: 0, x, y: 5, z: 7,
});
const pin = (id: string, more: Partial<MapLandmark> = {}): MapLandmark => ({
    id, label: id, world: [1, 5, 7], kind: 'poi', category: 'doors', ...more,
});
const room = (no: number, actors: PlacedActor[], pins: MapLandmark[] = []): GoalRoom => ({ room: no, actors, pins });
const goalsOf = (place: string, rooms: GoalRoom[]) =>
    withGoals(placeNamed(place), rooms).map(r => r.pins.filter(p => p.goal));

describe('TP-19: where a step ends, on the map', () => {
    it("is a pin of its own where someone stands, on the step's layer alone, drawn only while it is Next", () => {
        const [found] = goalsOf('Lake Hylia', [room(0, [actor('Rafrel', 40, '1'), actor('Rafrel', 90, '2')])]);
        expect(found).toEqual([
            {
                id: 'goal_auru', label: 'Auru', world: [90, 5, 7], kind: 'poi', category: 'story',
                context: STORY.flatMap(c => c.steps).find(s => s.id === 'auru')?.text,
                goal: { locationId: 'lake-hylia', pinId: 'goal_auru' },
            },
        ]);
    });

    it('is a boss’s own mark in a boss’s room, saying how to beat it and no sooner than the step may', () => {
        const [stallord] = goalsOf("Arbiter's Grounds, boss's room", [room(50, [actor('B_ds', 1)])]);
        expect(stallord).toMatchObject([{ label: 'Stallord', category: 'bosses', context: expect.stringContaining('Spinner') }]);
        const [zant] = goalsOf('Palace of Twilight, throne room', [room(10, [actor('zanB', 1, '0')])]);
        const step = STORY.flatMap(c => c.steps).find(s => s.id === 'zant');
        expect(zant).toMatchObject([{ category: 'bosses', contextRevealWhen: step?.revealWhen }]);
        expect(step?.revealWhen).toBeDefined();
        /* a fight in the open is no boss */
        expect(goalsOf('Hyrule Field', [room(13, [actor('E_rdy', 1, 'e')])])[0]?.map(p => p.category)).toEqual(['story-fights']);
    });

    it("is a chest in the step's own words while it is Next, and the plain chest, which says nothing, any other time", () => {
        const collectedBy = { bit: { set: 'chests', index: 1, mask: 1 } };
        const chests = [pin('chest_21_8', { label: 'Chest', collectedBy }), pin('chest_21_9')];
        const [found] = withGoals(placeNamed('Temple of Time'), [room(5, [], chests)]);
        const text = STORY.flatMap(c => c.steps).find(s => s.id === 'time-big-key')?.text;
        expect(found?.pins).toEqual([
            pin('chest_21_8', { label: 'Chest', collectedBy, hiddenWhen: { all: [VANILLA, isNext('time-big-key')] } }),
            pin('goal_time-big-key', {
                label: 'Big Key chest', collectedBy, context: text,
                goal: { locationId: 'temple-of-time', pinId: 'goal_time-big-key' },
            }),
            pin('chest_21_9'),
        ]);
    });

    it('is the way out itself, still drawn as before', () => {
        const way = pin('exit_3_0', { label: 'To Sacred Grove', kind: 'exit', opensPlace: 'sacred-grove' });
        const [out] = goalsOf('Lost Woods', [room(3, [], [way])]);
        expect(out).toEqual([
            { ...way, id: 'goal_skull-kid', goal: { locationId: 'lost-woods', pinId: 'goal_skull-kid', always: true } },
        ]);
    });

    it("is the boss's door in both rooms it stands between, one door", () => {
        const door = pin('door_12', { label: 'Boss door' });
        const other = pin('door_13', { world: [60, 5, 7] });
        const rooms = goalsOf('Goron Mines', [room(12, [actor('L2Bdoor', 1, '', 'DOOR')], [door, other]), room(3, [], [door])]);
        expect(rooms.map(pins => pins.map(p => [p.id, p.label]))).toEqual([
            [['goal_mines-door', 'Boss’s door']], [['goal_mines-door', 'Boss’s door']],
        ]);
    });

    it('is left out on a disc without it, and stops the build when the disc has it in two places', () => {
        expect(goalsOf('Lake Hylia', [room(0, [])])).toEqual([[]]);
        expect(goalsOf('Lake Hylia', [])).toEqual([]);
        const apart = [actor('Rafrel', 0, '2'), actor('Rafrel', 5000, '2')];
        expect(() => goalsOf('Lake Hylia', [room(0, apart)])).toThrow('goal_auru: Rafrel is in several spots of room 0');
        /* a step that names the first of several */
        const cats = [actor('Npc_ne', 3, '1'), actor('Npc_ne', 5000, '1')];
        expect(goalsOf('Ordon Village', [room(0, cats)])[0]?.map(p => p.world[0])).toEqual([3]);
    });
});
