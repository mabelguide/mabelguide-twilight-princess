import { guard, type Condition, type MapLandmark } from '@mabelguide/sdk';
import { PIN_CATEGORIES } from '../pin-categories.js';
import type { Place } from '../places.js';
import { VANILLA } from '../side/row.js';
import { goalPinId, isNext, STORY } from '../story/walkthrough.js';
import { placeNamed, type Goal, type Placed, type Spot } from '../story/step.js';
import type { PlacedActor } from './chunks.js';

/*
 * The spots the story's steps end at, found on the player's disc by what stands there. Each gets a pin
 * in the step's own words that shows only while Next is its step. A chest or a boss's door is already on
 * the map, and that pin makes way for the step's then. A way out keeps its own pin, marked, for it says
 * where it leads.
 *
 * A changed disc can lack one (a mod moves people about): its map is built without that mark, for the
 * map is worth more than the mark, and Missions still says where to go. disc.test.ts holds every one
 * of them to the disc the maps are made from.
 */

const BOSS_DOOR = /^L\dBdoor$/;
/* where one thing stands as a talk or a scene goes on: one spot to walk to */
const ONE_SPOT = 1000;

/* what fights, by the disc's own names; the last is the usurper on the throne */
const BOSS_PLACE = /, (mini)?boss's room$|, throne room$/;
const FIGHT = /^(E_|B_|zanB$)/;
/* what is neither met nor fought: a stone to push, a thing to take, a spot to stand at */
const THINGS: ReadonlySet<string> = new Set([
    'BbKago', 'BigVolc', 'Digholl', 'FSeirei', 'MR_Scrw', 'Obj_key', 'SCanCrs', 'SCannon', 'Seirei', 'Sekizoa',
    'TagStat', 'WarpBrg', 'Wchain', 'ZelR', 'ZelRo', 'mstrsrd', 'smgdoor', 'sword', 'wshield', 'zrZ',
]);
export function goalCategory(thing: string, place = ''): { category: string } {
    if (FIGHT.test(thing) && BOSS_PLACE.test(place)) return { category: PIN_CATEGORIES.bosses };
    if (FIGHT.test(thing)) return { category: PIN_CATEGORIES.storyFights };
    return THINGS.has(thing) ? { category: PIN_CATEGORIES.storyThings } : { category: PIN_CATEGORIES.story };
}

export interface GoalRoom {
    readonly room: number;
    readonly pins: readonly MapLandmark[];
    /** what stands in the room, on every story layer */
    readonly actors: readonly PlacedActor[];
}

interface PlaceGoal {
    readonly id: string;
    readonly step: string;
    readonly goal: Goal;
    /** what the step says, for the card of a pin of its own */
    readonly text: string;
    readonly revealWhen?: Condition;
}

const goalsIn = (place: Place): PlaceGoal[] =>
    STORY.flatMap(c => c.steps).flatMap(step => {
        const id = goalPinId(step);
        return id !== undefined && step.goal?.in === place.name ? [{ id, step: step.id, goal: step.goal, text: step.text, ...(step.revealWhen ? { revealWhen: step.revealWhen } : {}) }]
            : [];
    });

const tenth = (n: number): number => Math.round(n * 10) / 10;

/** The first of what is named in the room, all of them being at one spot. */
export function findPlaced(
    id: string,
    at: Placed,
    { room, actors }: Pick<GoalRoom, 'room' | 'actors'>,
): PlacedActor | undefined {
    const named = actors.filter(a => a.name === at.thing && (at.layer === undefined || a.layer === at.layer));
    const [first] = named;
    if (!first) return undefined;
    guard(
        at.isFirst === true || named.every(a => Math.hypot(a.x - first.x, a.z - first.z) < ONE_SPOT),
        `${id}: ${at.thing} is in several spots of room ${room}`,
    );
    return first;
}

/** The pin the map already has for a goal that is a chest, a way out or a boss's door. */
function findOwnPin(
    at: Exclude<Spot, Placed>,
    rooms: readonly GoalRoom[],
): MapLandmark | undefined {
    const pins = rooms.flatMap(r => r.pins);
    const door = 'bossDoor' in at && rooms.flatMap(r => r.actors).find(a => BOSS_DOOR.test(a.name));
    return pins.find(p => {
        if ('chest' in at) return p.id === `chest_${at.chest[0]}_${at.chest[1]}`;
        if ('wayTo' in at) return p.opensPlace === placeNamed(at.wayTo).id;
        return door && p.world[0] === tenth(door.x) && p.world[2] === tenth(door.z);
    });
}

/** The place's rooms with the story's goals among their pins. */
export function withGoals<R extends GoalRoom>(place: Place, rooms: readonly R[]): R[] {
    let out = [...rooms];
    for (const { id, step, goal, text, revealWhen } of goalsIn(place)) {
        const ref = { locationId: place.id, pinId: id };
        const { at } = goal;
        const says = {
            id,
            label: goal.label,
            context: text,
            ...(revealWhen ? { contextRevealWhen: revealWhen } : {}),
            goal: ref,
        };
        if ('thing' in at) {
            const room = out.find(r => r.room === at.room);
            const placed = room && findPlaced(id, at, room);
            if (!placed) continue;
            const { x, y, z } = placed;
            const pin: MapLandmark = {
                ...says,
                world: [tenth(x), tenth(y), tenth(z)],
                kind: 'poi',
                ...goalCategory(at.thing, place.name),
            };
            out = out.map(r => (r === room ? { ...r, pins: [...r.pins, pin] } : r));
        } else {
            const own = findOwnPin(at, out);
            if (!own) continue;
            const drawn: MapLandmark[] =
                'wayTo' in at
                    ? [{ ...own, id, goal: { ...ref, always: true } }]
                    : [{ ...own, hiddenWhen: { all: [VANILLA, isNext(step)] } }, { ...own, ...says }];
            /* a door between two rooms is in both their lists */
            out = out.map(r => ({ ...r, pins: r.pins.flatMap(p => (p.id === own.id ? drawn : [p])) }));
        }
    }
    return out;
}
