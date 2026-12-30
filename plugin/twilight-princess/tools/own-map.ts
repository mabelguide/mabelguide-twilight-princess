/*! Derived from zeldaret/tp (CC0-1.0): the shapes the game draws its own maps from (dDrawPath_c, d_map_path.h; dMpath_c::setPointer, d_map_path_dmap.cpp), and which of them its field map leaves out (dMenu_FmapMap_c::isDrawType, d_menu_fmap_map.cpp) */
import { guard } from '@mabelguide/sdk';
import { ChunkFile } from './chunks.js';
import type { Vec3 } from './kcl.js';
import type { Point, Triangle } from './raster.js';

/*
 * The game's own map of a room, as the flat areas it fills: Castle Town's streets, say, where the
 * collision is a few great slabs that run on under the houses. The ground is cut to these, so it
 * keeps its heights and loses what nobody can stand on.
 *
 * A record holds floors, a floor holds groups (some shown by a switch), a group holds lines and
 * triangle strips over one list of spots. Every offset counts from the record itself. A group's
 * switch isn't looked at: ground that opens later is still ground.
 */

const TAG = 'MPAT';
/* the room's own record: where its map lies from where the room itself does (dMapInfo_n::offsetPlus) */
const ROOM_TAG = 'FILI';
const [SHIFT_X_AT, SHIFT_Z_AT, TURN_AT] = [0x14, 0x18, 0x1c];
const FLOOR_BYTES = 8;
const GROUP_BYTES = 20;
const STRIP_BYTES = 8;
const SPOT_BYTES = 8;
/* drawn in play and never on the map screen: a mark over the ground, not ground */
const MAP_SCREEN_LEAVES_OUT = 0x40;

export type FlatTriangle = readonly [Point, Point, Point];

/** The areas the game's own map fills for a room; none for a file without a map. */
export function parseOwnMap(data: Uint8Array): FlatTriangle[] {
    const file = new ChunkFile(data);
    /* its count is of the groups, not of records */
    const record = file.findRecord(TAG);
    if (record === undefined) return [];
    const b = file.bytes;
    const room = file.findRecord(ROOM_TAG);
    guard(room !== undefined, 'a map of a room that has no record of its own (FILI)');
    guard(b.readInt16BE(room + TURN_AT) === 0, 'a map turned from its room: not worked out');
    const [shiftX, shiftZ] = [b.readFloatBE(room + SHIFT_X_AT), b.readFloatBE(room + SHIFT_Z_AT)];
    const offset = (at: number): number => record + b.readUInt32BE(at);
    const spots = offset(record + 8);
    const spot = (at: number): Point => {
        const from = spots + b.readUInt16BE(at) * SPOT_BYTES;
        return [b.readFloatBE(from) - shiftX, b.readFloatBE(from + 4) - shiftZ];
    };
    const out: FlatTriangle[] = [];
    const strip = (at: number): void => {
        if (b.readUInt8(at) & MAP_SCREEN_LEAVES_OUT) return;
        const indices = offset(at + 4);
        for (let i = 2; i < b.readUInt8(at + 1); i++)
            out.push([spot(indices + 2 * (i - 2)), spot(indices + 2 * (i - 1)), spot(indices + 2 * i)]);
    };
    for (let f = 0; f < b.readUInt8(record); f++) {
        const floor = offset(record + 4) + f * FLOOR_BYTES;
        for (let g = 0; g < b.readUInt8(floor + 1); g++) {
            const group = offset(floor + 4) + g * GROUP_BYTES;
            for (let s = 0; s < b.readUInt8(group + 4); s++) strip(offset(group + 16) + s * STRIP_BYTES);
        }
    }
    guard(out.length > 0, 'a room has a map of its own with no areas on it');
    return out;
}

const turn = ([ax, az]: Point, [bx, bz]: Point, x: number, z: number): number =>
    (bx - ax) * (z - az) - (bz - az) * (x - ax);

/** The part of a triangle over an area, seen from above, its heights kept. */
function cut(t: Triangle, area: FlatTriangle): Triangle[] {
    const [p, q, r] = area;
    const facing = Math.sign(turn(p, q, r[0], r[1]));
    if (facing === 0) return [];
    let shape: Vec3[] = [...t];
    for (const [from, to] of [[p, q], [q, r], [r, p]] as const) {
        const inside = (v: Vec3): number => facing * turn(from, to, v.x, v.z);
        shape = shape.flatMap((v, i) => {
            const next = shape[(i + 1) % shape.length] ?? v;
            const [here, there] = [inside(v), inside(next)];
            const kept = here >= 0 ? [v] : [];
            if (here >= 0 === there >= 0) return kept;
            const k = here / (here - there);
            const at = (axis: keyof Vec3): number => v[axis] + k * (next[axis] - v[axis]);
            return [...kept, { x: at('x'), y: at('y'), z: at('z') }];
        });
    }
    const [first] = shape;
    return shape.slice(2).flatMap((v, i): Triangle[] => {
        const before = shape[i + 1];
        return first && before ? [[first, before, v]] : [];
    });
}

/** Cuts a triangle to what lies over the areas. */
export function cutterTo(areas: readonly FlatTriangle[]): (t: Triangle) => Triangle[] {
    const boxes = areas.map(area => {
        const [[ax, az], [bx, bz], [cx, cz]] = area;
        return {
            area,
            x0: Math.min(ax, bx, cx),
            x1: Math.max(ax, bx, cx),
            z0: Math.min(az, bz, cz),
            z1: Math.max(az, bz, cz),
        };
    });
    return t => {
        const [a, b, c] = t;
        const [x0, x1] = [Math.min(a.x, b.x, c.x), Math.max(a.x, b.x, c.x)];
        const [z0, z1] = [Math.min(a.z, b.z, c.z), Math.max(a.z, b.z, c.z)];
        return boxes
            .filter(o => o.x0 < x1 && o.x1 > x0 && o.z0 < z1 && o.z1 > z0)
            .flatMap(o => cut(t, o.area));
    };
}
