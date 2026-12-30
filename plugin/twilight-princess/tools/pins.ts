/*! Derived from zeldaret/tp (CC0-1.0): a chest's number (d_a_tbox.h), a door's rooms and exit (d_door_param2.cpp), a scene exit's number and kind (d_a_scene_exit.cpp, d_a_scene_exit2.cpp), and which object each name is (d_stage.cpp's l_objectName) */
import { guard, type MapLandmark } from '@mabelguide/sdk';
import { PIN_CATEGORIES } from '../pin-categories.js';
import { findExitPlace, roomLabel, type Place } from '../places.js';
import { chestOpened } from '../save-flags.js';
import type { Exit, PlacedActor } from './chunks.js';
import { EXIT_NONE, type CollisionTri, type Vec3 } from './kcl.js';

/*
 * What a room's map marks: its chests, ticked by the bit the game saves; its doors; and its ways out,
 * named by the place each leads to. A chest says nothing of what it holds: the randomizer moves the
 * items, and a pin can't yet be told to keep quiet only then (docs/specs/tp.md).
 */

const CHEST_NAMES: ReadonlySet<string> = new Set(
    ['A0', 'A1', 'A2', 'B0', 'B1', 'B2', 'J0', 'P0', 'B00', 'B01', 'W0'].map(n => `tbox${n}`),
);
/* the little boxes of rupees and hearts that fill again: the game saves nothing of them */
const REFILLED_NAMES: ReadonlySet<string> = new Set(['tboxEL0', 'tboxEL1']);
const BOSS_DOOR = /^L\dBdoor$/;
const EXIT_BOX = 'scnChg';
/* the light that lifts Link out of a grotto */
const EXIT_LIGHT = 'scnChg2';
/* a box Link falls into and is put back from: not a way anywhere */
const FALL_KINDS: ReadonlySet<number> = new Set([3, 4]);
/* the edge of a long drop, boxed all along: more than a building's doors to one place */
const DROP_BOXES = 4;
/* one thing the disc places on several story layers, a little apart */
const SAME_SPOT = 150;
/* a way out's boxes and doors for one opening, one behind the other */
const SAME_OPENING = 700;

export interface PinRoom {
    readonly place: Place;
    readonly room: number;
    readonly saveTable: number;
    readonly exits: readonly Exit[];
}

const tenth = (n: number): number => Math.round(n * 10) / 10;
const worldOf = (p: Vec3): [number, number, number] => [tenth(p.x), tenth(p.y), tenth(p.z)];

const apart = (p: MapLandmark, q: MapLandmark): number =>
    Math.hypot(p.world[0] - q.world[0], p.world[1] - q.world[1], p.world[2] - q.world[2]);

function chestPin(a: PlacedActor, { saveTable }: PinRoom): MapLandmark | undefined {
    /* the list holds loose items, keys and a shop's helper too */
    if (!a.name.startsWith('tbox') || REFILLED_NAMES.has(a.name)) return undefined;
    guard(CHEST_NAMES.has(a.name), `the chest "${a.name}" is of no kind known here`);
    const no = (a.params >>> 6) & 0x3f;
    return {
        id: `chest_${saveTable}_${no}`,
        label: 'Chest',
        world: worldOf(a),
        kind: 'poi',
        category: PIN_CATEGORIES.chests,
        collectedBy: chestOpened(saveTable, no),
    };
}

/** The way out by an exit of the room's list; undefined for one that leads nowhere else: a place no
 * one plays (a test stage, a film), or this one. */
function exitPin(room: PinRoom, no: number, at: Vec3): MapLandmark | undefined {
    const exit = room.exits[no];
    const to = exit && findExitPlace(exit.stage, exit.room);
    if (!to) return undefined;
    const pin = {
        id: `exit_${room.room}_${no}_${Math.round(at.x)}_${Math.round(at.z)}`,
        world: worldOf(at),
        kind: 'exit' as const,
        category: PIN_CATEGORIES.exits,
    };
    if (to.id === room.place.id) {
        /* on to another of the place's own maps; back into this one is no way out */
        const label = to.roomNames && exit.room !== room.room && roomLabel(to.roomNames, exit.room);
        return label ? { ...pin, label: `To ${label}` } : undefined;
    }
    return { ...pin, label: `To ${to.name}`, opensPlace: to.id };
}

function doorPin(a: PlacedActor, room: PinRoom): MapLandmark {
    /* a door in a room's own list names the exit it leads out by; one the stage's file places
     * stands between two rooms, and those bits are its lamps' */
    const way = exitPin(room, (a.params >>> 25) & 0x3f, a);
    if (way) return way;
    return {
        id: `door_${room.room}_${Math.round(a.x)}_${Math.round(a.y)}_${Math.round(a.z)}`,
        label: BOSS_DOOR.test(a.name) ? 'Boss door' : 'Door',
        world: worldOf(a),
        kind: 'poi',
        category: PIN_CATEGORIES.doors,
    };
}

/** A door the stage's own file places between two rooms, and the first of them. */
export function stageDoor(a: PlacedActor, place: Place): { rooms: readonly number[]; pin: MapLandmark } {
    const [front, back] = [(a.params >>> 13) & 0x3f, (a.params >>> 19) & 0x3f];
    return { rooms: [front, back], pin: doorPin(a, { place, room: front, saveTable: 0, exits: [] }) };
}

function exitBoxPin(a: PlacedActor, room: PinRoom): MapLandmark | undefined {
    if (a.name === EXIT_LIGHT) return exitPin(room, a.params & 0xff, a);
    if (a.name !== EXIT_BOX || FALL_KINDS.has((a.params >>> 8) & 0xff)) return undefined;
    return exitPin(room, a.params & 0xff, a);
}

/** The middle of each exit the ground itself is marked with. */
function groundExits(tris: readonly CollisionTri[]): Array<{ no: number; at: Vec3 }> {
    const byExit = new Map<number, Vec3[]>();
    for (const t of tris) {
        const no = t.surface.exitId;
        if (no !== EXIT_NONE) byExit.set(no, [...(byExit.get(no) ?? []), t.a, t.b, t.c]);
    }
    return [...byExit].map(([no, points]) => {
        const mean = (axis: 'x' | 'y' | 'z') => points.reduce((s, p) => s + p[axis], 0) / points.length;
        return { no, at: { x: mean('x'), y: mean('y'), z: mean('z') } };
    });
}

/** One pin for a thing the disc lists more than once: a chest by its saved bit, a way out by where
 * it leads and the opening it is at, a door by its spot. */
export function distinct(pins: readonly (MapLandmark | undefined)[]): MapLandmark[] {
    const kept: MapLandmark[] = [];
    for (const pin of pins) {
        if (!pin) continue;
        const near = pin.kind === 'exit' ? SAME_OPENING : SAME_SPOT;
        const twin = kept.some(
            k => k.id === pin.id || (!pin.collectedBy && k.label === pin.label && apart(k, pin) < near),
        );
        if (!twin) kept.push(pin);
    }
    return kept;
}

/** The doors of a map, each once: rooms that meet at a door may each list it, a step apart. */
export function oneMarkADoor(pins: readonly MapLandmark[]): MapLandmark[] {
    const kept: MapLandmark[] = [];
    for (const p of pins) {
        const isDoor = p.category === PIN_CATEGORIES.doors && !p.goal;
        if (!isDoor || !kept.some(k => k.label === p.label && k.category === p.category && !k.goal && apart(k, p) <= SAME_SPOT)) kept.push(p);
    }
    return kept;
}

/** Of the boxes along one drop's edge, the one nearest their middle. */
function withoutDrops(actors: readonly PlacedActor[]): PlacedActor[] {
    const boxes = (a: PlacedActor) =>
        actors.filter(b => b.name === EXIT_BOX && (b.params & 0xff) === (a.params & 0xff));
    return actors.filter(a => {
        if (a.name !== EXIT_BOX) return true;
        const edge = boxes(a);
        if (edge.length <= DROP_BOXES) return true;
        const mean = (axis: 'x' | 'z') => edge.reduce((s, b) => s + b[axis], 0) / edge.length;
        const [x, z] = [mean('x'), mean('z')];
        const off = (b: PlacedActor) => Math.hypot(b.x - x, b.z - z);
        return edge.every(b => b === a || off(a) < off(b));
    });
}

/** A room's pins, from what its file places and its ground. */
export function roomPins(actors: readonly PlacedActor[], tris: readonly CollisionTri[], room: PinRoom): MapLandmark[] {
    return distinct([
        ...withoutDrops(actors).map(a => {
            switch (a.list) {
                case 'TRES':
                    return chestPin(a, room);
                case 'DOOR':
                    return doorPin(a, room);
                case 'SCOB':
                    return exitBoxPin(a, room);
                case 'ACTR':
                    return undefined;
            }
        }),
        ...groundExits(tris).map(({ no, at }) => exitPin(room, no, at)),
    ]);
}
