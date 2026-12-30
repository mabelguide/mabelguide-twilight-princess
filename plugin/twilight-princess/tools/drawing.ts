import type { FloorplanLayer, MapLandmark } from '@mabelguide/sdk';
import type { Loop } from './raster.js';

/*
 * How a map frames the world and what it draws: world (x, z) → map (u, v) on a 1000 × 950
 * canvas, u = scale·x + tx, v = scale·z + ty (z grows down the page, as the game's own map has south).
 * Copied from mabelguide-gamecube's plugin/wind-waker/tools/drawing.ts (this project's own MIT code: a plugin
 * repo can't import another's), as are heights.ts and raster.ts.
 */

export const VIEW_W = 1000;
export const VIEW_H = 950;
const AVAIL_W = 840;
const AVAIL_H = 790;
const CENTER_U = 500;
const CENTER_V = 475;

export interface Extent {
    xMin: number;
    xMax: number;
    zMin: number;
    zMax: number;
}

export interface Affine {
    scale: number;
    tx: number;
    ty: number;
}

const round = (x: number, places: number): number => {
    const k = 10 ** places;
    return Math.round(x * k) / k;
};

/** The largest scale at which the extent fits the canvas, centred; a span below `minSpan` world
 * units is framed as if it were that wide. */
export function computeAffine({ xMin, xMax, zMin, zMax }: Extent, minSpan: number): Affine {
    const spanX = Math.max(xMax - xMin, minSpan);
    const spanZ = Math.max(zMax - zMin, minSpan);
    const scale = round(Math.min(AVAIL_W / spanX, AVAIL_H / spanZ), 7);
    return {
        scale,
        tx: round(CENTER_U - scale * 0.5 * (xMax + xMin), 2),
        ty: round(CENTER_V - scale * 0.5 * (zMax + zMin), 2),
    };
}

export const affineMatrix = (a: Affine): [number, number, number, number, number, number] => [
    a.scale,
    0,
    a.tx,
    0,
    a.scale,
    a.ty,
];

const num = (x: number): string => String(round(x, 1));
const u = (a: Affine, x: number): number => a.scale * x + a.tx;
const v = (a: Affine, z: number): number => a.scale * z + a.ty;

/** Loops as one even-odd path in map units. */
export const loopsPath = (a: Affine, loops: readonly Loop[]): string =>
    loops.map(l => `M${l.map(([x, z]) => `${num(u(a, x))},${num(v(a, z))}`).join('L')}Z`).join('');

/* the fills under the app's own shading; an older app or a device that can't shade draws them */
export const COLOURS = {
    water: '#1d4a63',
    waterEdge: '#3d7f9c',
    /* the shading's own greys (the core's HEIGHT_MID, and heights.ts' edge), so a map without the
     * shading doesn't look like one that marks something */
    floor: '#5a6175',
    floorEdge: '#a4abbb',
    lava: '#5c2418',
    lavaEdge: '#e0663a',
} as const;

/** Each shape (a room, an island) filled and outlined; nothing for no shapes. */
export function filledShapes(
    a: Affine,
    shapes: ReadonlyArray<readonly Loop[]>,
    fill: string,
    stroke: string,
): FloorplanLayer[] {
    const paths = shapes.filter(s => s.length).map(s => loopsPath(a, s));
    if (!paths.length) return [];
    return [
        { fill, fillRule: 'evenodd', paths },
        { stroke, strokeWidth: 1.5, paths },
    ];
}

/** Three calibration landmarks spread over the canvas, so the app can recover the world → map
 * transform from the pins alone. */
export function calibration(a: Affine, y: number): MapLandmark[] {
    const at = (pu: number, pv: number, i: number): MapLandmark => ({
        id: `ref_${i}`,
        label: `Reference ${i + 1}`,
        world: [round((pu - a.tx) / a.scale, 1), round(y, 1), round((pv - a.ty) / a.scale, 1)],
        kind: 'calibration',
        spoilerFree: false,
    });
    return [at(250, 250, 0), at(750, 250, 1), at(500, 700, 2)];
}
