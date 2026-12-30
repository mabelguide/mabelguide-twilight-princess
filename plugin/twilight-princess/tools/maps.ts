/*! Derived from zeldaret/tp (CC0-1.0): which floor a room's height is on (calcFloorNo and calcNowStayFloorNo, d_map_path_dmap.cpp) */
import {
    guardNotNull,
    type FloorplanDrawingOutput,
    type LocationMeta,
    type MapLandmark,
    type MapLayer,
} from '@mabelguide/sdk';
import { roomLabel, type Place } from '../places.js';
import { floorBottom, floorOf, type FloorSpan, type StageSettings } from './chunks.js';
import {
    affineMatrix,
    calibration,
    COLOURS,
    computeAffine,
    filledShapes,
    VIEW_H,
    VIEW_W,
    type Affine,
    type Extent,
} from './drawing.js';
import { shadeGround } from './heights.js';
import { oneMarkADoor } from './pins.js';
import { isGround, isWaterTop, MATERIAL_LAVA, type CollisionTri } from './kcl.js';
import { cutterTo, type FlatTriangle } from './own-map.js';
import { cellLoops, gridSize, trianglesToCells, type Loop, type Triangle } from './raster.js';

/*
 * A place's map from its rooms' collision: the ground Link walks, water and lava, with the pins. A
 * dungeon gets a layer per floor, by the game's own floor heights; a place whose rooms lie over
 * each other with no floors gets one per room (places.ts); any other is one layer. All the floors
 * of a dungeon share one frame, so the map holds still between them.
 */

export interface RoomData {
    readonly room: number;
    readonly tris: readonly CollisionTri[];
    readonly pins: readonly MapLandmark[];
    /** the dungeon floors it reaches; undefined where the stage has none */
    readonly span?: FloorSpan;
}

export interface Floorplan {
    readonly id: string;
    readonly drawing: FloorplanDrawingOutput;
}

export interface BuiltMap {
    readonly location: LocationMeta;
    readonly floorplans: Floorplan[];
}

/* yaw 0 faces +z, which the map draws downward, and turns towards +x (right) */
const HEADING_OFFSET_DEG = 180;
const HEADING_SIGN = -1;
const HYSTERESIS_MS = 500;
/** Grid cells along a map's longer side. */
const CELLS_ACROSS = 200;
/** The smallest span a map frames, in world units (Link is about 170 tall). */
const MIN_SPAN = 1500;
/* "no bottom" and "no top" in a layer's finite range, past any height a stage reaches */
const BELOW_ALL_Y = -1_000_000;
const ABOVE_ALL_Y = 1_000_000;

const triangle = (t: CollisionTri): Triangle => [t.a, t.b, t.c];
const isLava = (t: CollisionTri): boolean => t.surface.material === MATERIAL_LAVA;
const isWalked = (t: CollisionTri): boolean => isGround(t) && !isLava(t) && !t.surface.isWater;
const groundOf = (tris: readonly CollisionTri[]): Triangle[] => tris.filter(isWalked).map(triangle);
const waterOf = (tris: readonly CollisionTri[]): Triangle[] => tris.filter(isWaterTop).map(triangle);
const lavaOf = (tris: readonly CollisionTri[]): Triangle[] =>
    tris.filter(t => isGround(t) && isLava(t)).map(triangle);
const drawnOf = (tris: readonly CollisionTri[]): Triangle[] => [
    ...groundOf(tris),
    ...waterOf(tris),
    ...lavaOf(tris),
];

/** A room's collision with the ground Link walks, and the water, cut to the game's own map of the room. */
export function cutGround(tris: readonly CollisionTri[], areas: readonly FlatTriangle[]): CollisionTri[] {
    const cut = cutterTo(areas);
    return tris.flatMap(t =>
        isWalked(t) || isWaterTop(t) ? cut(triangle(t)).map(([a, b, c]) => ({ ...t, a, b, c })) : [t],
    );
}

function extentOf(tris: readonly Triangle[]): Extent | undefined {
    if (tris.length === 0) return undefined;
    const e: Extent = { xMin: Infinity, xMax: -Infinity, zMin: Infinity, zMax: -Infinity };
    for (const t of tris) {
        for (const p of t) {
            e.xMin = Math.min(e.xMin, p.x);
            e.xMax = Math.max(e.xMax, p.x);
            e.zMin = Math.min(e.zMin, p.z);
            e.zMax = Math.max(e.zMax, p.z);
        }
    }
    return e;
}

function medianY(tris: readonly Triangle[]): number {
    const ys = tris.map(([a, b, c]) => (a.y + b.y + c.y) / 3).sort((p, q) => p - q);
    const middle = ys[Math.floor(ys.length / 2)];
    guardNotNull(middle, 'no ground to take a height from');
    return middle;
}

interface Frame {
    readonly affine: Affine;
    /** a grid cell's side, in world units */
    readonly cell: number;
}

/** Framed on the ground Link walks: a lake around it runs off the edges. */
function frameOf(rooms: readonly RoomData[]): Frame | undefined {
    const extent =
        extentOf(rooms.flatMap(r => groundOf(r.tris))) ?? extentOf(rooms.flatMap(r => drawnOf(r.tris)));
    if (!extent) return undefined;
    return {
        affine: computeAffine(extent, MIN_SPAN),
        cell: gridSize(extent.xMax - extent.xMin, extent.zMax - extent.zMin, CELLS_ACROSS),
    };
}

function drawRooms({ affine, cell }: Frame, rooms: readonly RoomData[]): FloorplanDrawingOutput {
    const loops = (tris: readonly Triangle[]): Loop[] => cellLoops(trianglesToCells(tris, cell), cell);
    const grounds = rooms.map(r => groundOf(r.tris));
    const all = (of: typeof groundOf) => rooms.flatMap(r => of(r.tris));
    return {
        width: VIEW_W,
        height: VIEW_H,
        ...shadeGround(affine, grounds.flat(), {
            under: [
                ...filledShapes(affine, [loops(all(waterOf))], COLOURS.water, COLOURS.waterEdge),
                ...filledShapes(affine, [loops(all(lavaOf))], COLOURS.lava, COLOURS.lavaEdge),
            ],
            flat: filledShapes(affine, grounds.map(loops), COLOURS.floor, COLOURS.floorEdge),
        }),
    };
}

const isFramed = (a: Affine, p: MapLandmark): boolean => {
    const [u, v] = [a.scale * p.world[0] + a.tx, a.scale * p.world[2] + a.ty];
    return u >= 0 && u <= VIEW_W && v >= 0 && v <= VIEW_H;
};

interface LayerInput {
    readonly id: string;
    readonly name: string;
    readonly rooms: readonly RoomData[];
    readonly yRange?: [number, number];
    /** the rooms Link may be in for it, when not just the drawn ones */
    readonly roomIds?: readonly number[];
    /** a frame shared with other layers, or its own */
    readonly frame?: Frame;
}

interface DrawnLayer {
    readonly layer: Omit<MapLayer, 'priority'>;
    readonly plan: Floorplan;
}

/** One layer of the map; undefined when there is nothing to draw. */
function drawLayer(place: Place, l: LayerInput): DrawnLayer | undefined {
    const frame = l.frame ?? frameOf(l.rooms);
    const drawn = l.rooms.flatMap(r => drawnOf(r.tris));
    if (!frame || drawn.length === 0) return undefined;
    /* a stage's own door stands in both its rooms' lists */
    const pins = new Map(l.rooms.flatMap(r => r.pins).map(p => [p.id, p]));
    return {
        layer: {
            id: l.id,
            name: l.name,
            rooms: [...(l.roomIds ?? l.rooms.map(r => r.room))],
            ...(l.yRange ? { yRange: l.yRange } : {}),
            svg: `maps/${l.id}.svg`,
            affine: affineMatrix(frame.affine),
            headingOffsetDeg: HEADING_OFFSET_DEG,
            headingSign: HEADING_SIGN,
            landmarks: [
                ...calibration(frame.affine, medianY(drawn)),
                ...oneMarkADoor([...pins.values()])
                    .filter(p => isFramed(frame.affine, p))
                    .map(p => ({ ...p, area: place.id })),
            ],
        },
        plan: { id: l.id, drawing: drawRooms(frame, l.rooms) },
    };
}

function builtMap(place: Place, layers: readonly DrawnLayer[]): BuiltMap | undefined {
    if (layers.length === 0) return undefined;
    return {
        location: {
            name: place.name,
            map: {
                viewBox: [VIEW_W, VIEW_H],
                hysteresisMs: HYSTERESIS_MS,
                layers: layers.map(({ layer }, i) => ({ ...layer, priority: i + 1 })),
            },
        },
        floorplans: layers.map(l => l.plan),
    };
}

/** A floor's name as the game writes it: 1F up, B1 down. */
export const floorLabel = (floor: number): string => (floor >= 0 ? `${floor + 1}F` : `B${-floor}`);

/** The floor a height is on in a room: the game keeps to the floors the room itself reaches. */
export const roomFloor = (stage: StageSettings, span: FloorSpan, y: number): number =>
    Math.min(span.highest, Math.max(span.lowest, floorOf(stage, y)));

const middleY = (t: CollisionTri): number => (t.a.y + t.b.y + t.c.y) / 3;

function spanOf(r: RoomData): FloorSpan {
    guardNotNull(r.span, `room ${r.room} has no floors`);
    return r.span;
}

function floorLayers(place: Place, rooms: readonly RoomData[], stage: StageSettings): DrawnLayer[] {
    const frame = frameOf(rooms);
    if (!frame) return [];
    /* spread-ok: one number a room, and a stage has 64 at most */
    const lowest = Math.min(...rooms.map(r => spanOf(r).lowest));
    /* spread-ok: one number a room */
    const highest = Math.max(...rooms.map(r => spanOf(r).highest));
    const layers: DrawnLayer[] = [];
    /* top first, so that at a floor's very start the floor over it wins, as the game has it */
    for (let floor = highest; floor >= lowest; floor--) {
        const isOn = (r: RoomData, y: number) => roomFloor(stage, spanOf(r), y) === floor;
        const onFloor = rooms
            .filter(r => spanOf(r).lowest <= floor && floor <= spanOf(r).highest)
            .map(r => ({
                ...r,
                tris: r.tris.filter(t => isOn(r, middleY(t))),
                pins: r.pins.filter(p => isOn(r, p.world[1])),
            }));
        const label = floorLabel(floor);
        const drawn = drawLayer(place, {
            id: `${place.id}.${label.toLowerCase()}`,
            name: `${place.name} - ${label}`,
            rooms: onFloor.filter(r => drawnOf(r.tris).length > 0),
            roomIds: onFloor.map(r => r.room),
            yRange: [
                floor === lowest ? BELOW_ALL_Y : floorBottom(stage, floor),
                floor === highest ? ABOVE_ALL_Y : floorBottom(stage, floor + 1),
            ],
            frame,
        });
        if (drawn) layers.push(drawn);
    }
    return layers;
}

function roomLayers(
    place: Place,
    rooms: readonly RoomData[],
    names: NonNullable<Place['roomNames']>,
): DrawnLayer[] {
    return rooms.flatMap(r => {
        const label = roomLabel(names, r.room);
        if (label === undefined) return [];
        const drawn = drawLayer(place, {
            id: `${place.id}.${r.room}`,
            name: `${place.name} - ${label}`,
            rooms: [r],
        });
        return drawn ? [drawn] : [];
    });
}

/** A place's map; undefined when the disc has no ground for it. */
export function placeMap(
    place: Place,
    rooms: readonly RoomData[],
    stage: StageSettings,
): BuiltMap | undefined {
    if (place.roomNames) return builtMap(place, roomLayers(place, rooms, place.roomNames));
    /* one storey is a map without floors, as a field is */
    const isStoreyed =
        rooms.every(r => r.span !== undefined) &&
        new Set(rooms.flatMap(r => [spanOf(r).lowest, spanOf(r).highest])).size > 1;
    if (isStoreyed) return builtMap(place, floorLayers(place, rooms, stage));
    const one = drawLayer(place, { id: place.id, name: place.name, rooms });
    return builtMap(place, one ? [one] : []);
}
