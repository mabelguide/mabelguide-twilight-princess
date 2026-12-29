import { buildDisc, buildRarc, writer } from '../../gamecube/fixtures/fake-disc.js';
import type { Vec3 } from '../tools/kcl.js';

/* Hand-made stage files, written from the formats' layouts (tools/kcl.ts, tools/chunks.ts). */

type Corner = readonly [number, number, number];

export interface FakeTri {
    corners: readonly [Corner, Corner, Corner];
    /** the number of its surface */
    surface?: number;
}

const vec = ([x, y, z]: Corner): Vec3 => ({ x, y, z });
const minus = (p: Vec3, q: Vec3): Vec3 => ({ x: p.x - q.x, y: p.y - q.y, z: p.z - q.z });
const cross = (p: Vec3, q: Vec3): Vec3 => ({
    x: p.y * q.z - p.z * q.y,
    y: p.z * q.x - p.x * q.z,
    z: p.x * q.y - p.y * q.x,
});
const dot = (p: Vec3, q: Vec3): number => p.x * q.x + p.y * q.y + p.z * q.z;
const unit = (p: Vec3): Vec3 => {
    const l = Math.hypot(p.x, p.y, p.z);
    return { x: p.x / l, y: p.y / l, z: p.z / l };
};

/** Triangles as the game's prisms: a corner, the height to the far edge, and the edges' normals. */
export function kclFile(tris: readonly FakeTri[]): Uint8Array {
    const [positions, normals] = [writer(), writer()];
    const prisms = writer().pad(16);
    const put = (w: ReturnType<typeof writer>, p: Vec3): number => {
        const index = w.length / 12;
        w.f32(p.x).f32(p.y).f32(p.z);
        return index;
    };
    for (const { corners, surface = 0 } of tris) {
        const [a, b, c] = [vec(corners[0]), vec(corners[1]), vec(corners[2])];
        const face = unit(cross(minus(b, a), minus(c, a)));
        const far = unit(cross(minus(c, b), face));
        prisms.f32(dot(minus(b, a), far)).u16(put(positions, a)).u16(put(normals, face));
        prisms.u16(put(normals, unit(cross(minus(c, a), face))));
        prisms.u16(put(normals, unit(cross(face, minus(b, a)))));
        prisms.u16(put(normals, far)).u16(surface);
    }
    const at = [16, 16 + positions.length, 16 + positions.length + normals.length] as const;
    const w = writer().u32(at[0]).u32(at[1]).u32(at[2]).u32(at[2] + prisms.length);
    return w.raw(positions.done()).raw(normals.done()).raw(prisms.done()).pad(at[2] + prisms.length + 4).done();
}

/** Two triangles facing up over a rectangle. */
export function floor(x0: number, z0: number, x1: number, z1: number, y = 0, surface = 0): FakeTri[] {
    return [
        { corners: [[x0, y, z0], [x0, y, z1], [x1, y, z1]], surface },
        { corners: [[x0, y, z0], [x1, y, z1], [x1, y, z0]], surface },
    ];
}

export interface FakeSurface {
    exit?: number;
    material?: number;
    ground?: number;
    water?: boolean;
    through?: boolean;
}

export function plcFile(surfaces: readonly FakeSurface[]): Uint8Array {
    const w = writer().ascii('SPLC').u16(0x14).u16(surfaces.length);
    for (const s of surfaces) {
        w.u32((s.exit ?? 0x3f) | (s.through ? 1 << 16 : 0));
        w.u32(((s.material ?? 0) << 12) | ((s.ground ?? 0) << 19));
        w.u32(0).u32(0).u32(s.water ? 1 << 8 : 0);
    }
    return w.done();
}

export interface FakeActor {
    name: string;
    params?: number;
    at: Corner;
}

type Chunk = readonly [tag: string, entries: readonly Uint8Array[]];

export function chunkFile(chunks: readonly Chunk[]): Uint8Array {
    const head = writer().u32(chunks.length);
    const body = writer();
    const start = 4 + chunks.length * 12;
    for (const [tag, entries] of chunks) {
        head.ascii(tag, 4).u32(entries.length).u32(start + body.length);
        for (const e of entries) body.raw(e);
    }
    return head.raw(body.done()).done();
}

const actor = (bytes: number) => (a: FakeActor) =>
    writer().ascii(a.name, 8).u32(a.params ?? 0).f32(a.at[0]).f32(a.at[1]).f32(a.at[2]).pad(bytes).done();
export const placed = (tag: string, list: readonly FakeActor[]): Chunk => [
    tag,
    list.map(actor(/^(Doo|SCO)/.test(tag) ? 0x24 : 0x20)),
];
export const exits = (list: ReadonlyArray<readonly [string, number]>): Chunk => [
    'SCLS',
    list.map(([stage, room]) => writer().ascii(stage, 8).u8(0).u8(room).pad(13).done()),
];
export const stag = (table: number, gap = 600, up = 100, down = 100): Chunk => [
    'STAG',
    [writer().pad(9).u8(table << 1).pad(0x1a).u16(gap).u16(up).u16(down).pad(0x3c).done()],
];
export const fili = (lowest: number, highest: number): Chunk => [
    'FILI',
    [writer().pad(0x10).u8(lowest).u8(highest).pad(0x20).done()],
];

type Spot = readonly [number, number];
/** A strip of triangles on the game's own map; `hidden`: one the map screen leaves out. */
export interface FakeArea {
    strip: readonly Spot[];
    hidden?: boolean;
}

/** The file with a room's own map: one floor of one group, its spots `shift` from where the room is. */
export function ownMapFile(areas: readonly FakeArea[], [shiftX, shiftZ]: Spot = [0, 0], turn = 0): Uint8Array {
    const spots = areas.flatMap(a => a.strip);
    const [floorAt, groupAt, spotsAt] = [12, 20, 40];
    const stripsAt = spotsAt + spots.length * 8;
    const indicesAt = stripsAt + areas.length * 8;
    const w = writer().u8(1).pad(4).u32(floorAt).u32(spotsAt);
    w.u8(0).u8(1).pad(floorAt + 4).u32(groupAt);
    w.u8(0xff).u8(1).pad(groupAt + 4).u8(areas.length).pad(groupAt + 16).u32(stripsAt);
    for (const [x, z] of spots) w.f32(x + shiftX).f32(z + shiftZ);
    let first = 0;
    for (const a of areas) {
        w.u8(a.hidden ? 0x40 : 0).u8(a.strip.length).u16(0).u32(indicesAt + first * 2);
        first += a.strip.length;
    }
    spots.forEach((_, i) => w.u16(i));
    return chunkFile([
        ['FILI', [writer().pad(0x14).f32(shiftX).f32(shiftZ).u16(turn).pad(0x20).done()]],
        ['MPAT', [w.done()]],
    ]);
}

/** The archive with the fields' own maps, by `stage/room`. */
export const fieldMaps = (maps: Readonly<Record<string, Uint8Array>>): [string, Uint8Array] => [
    'res/FieldMap/Field0.arc',
    buildRarc('field0', new Map(Object.entries(maps).map(([path, data]) => [`${path}.dzs`, data]))),
];

export interface FakeRoom {
    tris: readonly FakeTri[];
    surfaces?: readonly FakeSurface[];
    chunks?: readonly Chunk[];
    floors?: readonly [number, number];
}

/** A stage's files on the disc, by path. */
export function stageFiles(
    stage: string,
    rooms: Readonly<Record<number, FakeRoom>>,
    chunks: readonly Chunk[] = [stag(0)],
): Array<[string, Uint8Array]> {
    const two = (n: string) => n.padStart(2, '0');
    const own = Object.entries(rooms).flatMap(([n, r]): Array<[string, Uint8Array]> =>
        r.floors ? [[`dzs/room${n}.dzs`, chunkFile([fili(...r.floors)])]] : [],
    );
    return [
        [`res/Stage/${stage}/STG_00.arc`, buildRarc('stage', new Map([['dzs/stage.dzs', chunkFile(chunks)], ...own]))],
        ...Object.entries(rooms).map(([n, r]): [string, Uint8Array] => [
            `res/Stage/${stage}/R${two(n)}_00.arc`,
            buildRarc('room', new Map([
                ['dzr/room.dzr', chunkFile(r.chunks ?? [])],
                ['kcl/room.kcl', kclFile(r.tris)],
                ['plc/room.plc', plcFile(r.surfaces ?? [{}])],
            ])),
        ]),
    ];
}

export const fakeDisc = (files: ReadonlyArray<readonly [string, Uint8Array]>, id = 'GZ2E01.00'): Uint8Array =>
    buildDisc(id, new Map(files));
