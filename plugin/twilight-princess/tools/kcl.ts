/*! Derived from zeldaret/tp (CC0-1.0): the collision's layout (KC_Header and KC_PrismData, d_bg_w_kcol.h; sBgPlc, d_bg_plc.h), a triangle's corners as dBgWKCol::GetTriPnt makes them, the surface bits dBgPc reads (d_bg_pc.h), cBgW_CheckBGround, and what Link's ground checks make of them (d_a_alink.cpp) */
import { Bytes, guard } from '@mabelguide/sdk';

/*
 * A room's collision: `kcl/room.kcl`, triangles held as prisms, and `plc/room.plc`, what each kind of
 * surface is. The kcl's header is four offsets (positions, normals, prisms, blocks); a prism is
 * 16 bytes: its height, a corner, its face's normal, its three edges' normals and its surface. Prism
 * numbers start at 1, so the header points one prism before the first. Both hold big-endian numbers,
 * in the stage's own coordinates.
 */

export interface Vec3 {
    x: number;
    y: number;
    z: number;
}

export interface CollisionTri {
    readonly a: Vec3;
    readonly b: Vec3;
    readonly c: Vec3;
    /** the unit normal's y */
    readonly normalY: number;
    readonly surface: Surface;
}

export interface Surface {
    /** the exit it leads out by, an index in the room's list; EXIT_NONE for none */
    readonly exitId: number;
    /** what it is made of */
    readonly material: number;
    /** what standing on it does (dBgS::GetGroundCode) */
    readonly groundCode: number;
    readonly isWater: boolean;
    /** Link passes through it: it stops other things */
    readonly linkThrough: boolean;
}

export const EXIT_NONE = 0x3f;
/** sBgPc's first attribute: lava (what the spinner and the ball ask of a surface before it burns) */
export const MATERIAL_LAVA = 6;
/** the floors that send Link back where he came in: a pit's bottom, and quicksand's */
const FALL_CODES: ReadonlySet<number> = new Set([4, 10]);
/** cBgW_CheckBGround */
export const GROUND_MIN_NORMAL_Y = 0.5;

const KCL_HEADER_BYTES = 0x10;
const PRISM_BYTES = 0x10;
const VEC_BYTES = 12;
const PLC_HEADER_BYTES = 8;
const PLC_CODE_BYTES = 0x14;
/* cM3d_IsZero */
const NEARLY_ZERO = 3.814697e-6;

export function parseSurfaces(data: Uint8Array): Surface[] {
    const bytes = new Bytes(data);
    guard(bytes.toString('latin1', 0, 4) === 'SPLC', 'room.plc: not a surface list');
    guard(bytes.readUInt16BE(4) === PLC_CODE_BYTES, 'room.plc: a surface is not 20 bytes');
    const count = bytes.readUInt16BE(6);
    guard(
        PLC_HEADER_BYTES + count * PLC_CODE_BYTES <= bytes.length,
        `room.plc: ${count} surfaces run off the file`,
    );
    return Array.from({ length: count }, (_, i) => {
        const at = PLC_HEADER_BYTES + i * PLC_CODE_BYTES;
        const [code0, code1, code4] = [0, 4, 16].map(o => bytes.readUInt32BE(at + o));
        guard(code0 !== undefined && code1 !== undefined && code4 !== undefined, 'room.plc');
        return {
            exitId: code0 & 0x3f,
            linkThrough: (code0 & (1 << 16)) !== 0,
            material: (code1 >>> 12) & 0xf,
            groundCode: (code1 >>> 19) & 0x1f,
            isWater: (code4 & (1 << 8)) !== 0,
        };
    });
}

const cross = (p: Vec3, q: Vec3): Vec3 => ({
    x: p.y * q.z - p.z * q.y,
    y: p.z * q.x - p.x * q.z,
    z: p.x * q.y - p.y * q.x,
});
const dot = (p: Vec3, q: Vec3): number => p.x * q.x + p.y * q.y + p.z * q.z;

/** Every triangle of a room, with its surface. A prism whose edges make no triangle is skipped, as
 * the game's own reader answers none for it. */
export function parseCollision(kcl: Uint8Array, surfaces: readonly Surface[]): CollisionTri[] {
    const bytes = new Bytes(kcl);
    guard(bytes.length >= KCL_HEADER_BYTES, 'room.kcl: too short for its header');
    const [positions, normals, prisms, blocks] = [0, 4, 8, 12].map(o => bytes.readUInt32BE(o));
    guard(
        positions !== undefined && normals !== undefined && prisms !== undefined && blocks !== undefined,
        'room.kcl: no header',
    );
    guard(prisms < blocks && blocks <= bytes.length, 'room.kcl: its prisms are out of order');
    const vec = (table: number, i: number): Vec3 => {
        const at = table + i * VEC_BYTES;
        guard(at + VEC_BYTES <= bytes.length, () => `room.kcl: vector ${i} runs off the file`);
        return {
            x: bytes.readFloatBE(at),
            y: bytes.readFloatBE(at + 4),
            z: bytes.readFloatBE(at + 8),
        };
    };
    const tris: CollisionTri[] = [];
    for (let at = prisms + PRISM_BYTES; at + PRISM_BYTES <= blocks; at += PRISM_BYTES) {
        const height = bytes.readFloatBE(at);
        const index = (o: number) => bytes.readUInt16BE(at + o);
        const a = vec(positions, index(4));
        const face = vec(normals, index(6));
        const far = vec(normals, index(12));
        const alongB = cross(vec(normals, index(10)), face);
        const alongC = cross(face, vec(normals, index(8)));
        const [db, dc] = [dot(alongB, far), dot(alongC, far)];
        if (Math.abs(db) < NEARLY_ZERO || Math.abs(dc) < NEARLY_ZERO) continue;
        const corner = (along: Vec3, d: number): Vec3 => ({
            x: a.x + (along.x * height) / d,
            y: a.y + (along.y * height) / d,
            z: a.z + (along.z * height) / d,
        });
        const [b, c] = [corner(alongB, db), corner(alongC, dc)];
        guard(
            [a, b, c].every(p => [p.x, p.y, p.z].every(Number.isFinite)),
            () => `room.kcl: the triangle at ${at} is not made of numbers`,
        );
        const surface = surfaces[index(14)];
        guard(surface, () => `room.kcl: the triangle at ${at} has no surface ${index(14)}`);
        tris.push({ a, b, c, normalY: face.y, surface });
    }
    return tris;
}

/** Whether Link can stand on it: it faces up, holds him, and doesn't send him back. */
export const isGround = (t: CollisionTri): boolean =>
    t.normalY >= GROUND_MIN_NORMAL_Y && !t.surface.linkThrough && !FALL_CODES.has(t.surface.groundCode);

/** The top of a stretch of water, which Link swims under or walks into. */
export const isWaterTop = (t: CollisionTri): boolean =>
    t.surface.isWater && t.normalY >= GROUND_MIN_NORMAL_Y;
