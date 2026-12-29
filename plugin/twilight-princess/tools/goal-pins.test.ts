import type { MapLandmark } from '@gameslate/sdk';
import { describe, expect, it } from 'vitest';
import { placeNamed } from '../story/step.js';
import type { ActorList, PlacedActor } from './chunks.js';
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
                goal: { locationId: 'lake-hylia', pinId: 'goal_auru' },
            },
        ]);
    });

    it('is the chest itself, and the way out itself, each still drawn as before', () => {
        const [chest] = goalsOf('Temple of Time', [room(5, [], [pin('chest_21_8', { label: 'Chest' }), pin('chest_21_9')])]);
        expect(chest).toEqual([
            pin('chest_21_8', {
                label: 'Chest',
                goal: { locationId: 'temple-of-time', pinId: 'chest_21_8', always: true },
            }),
        ]);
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
        expect(rooms.map(pins => pins.map(p => p.id))).toEqual([['goal_mines-door'], ['goal_mines-door']]);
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
