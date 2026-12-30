import { guard, type AssetOutput } from '@mabelguide/sdk';
import { decodeBti, type RgbaImage } from '../../gamecube/bti.js';
import type { GcDisc } from '../../gamecube/disc.js';
import { getArchiveFile, readArchive, type RarcFiles } from '../../gamecube/rarc.js';
import { BOTTLE, BOTTLE_ICONS, type BottleIcon, ITEM_ICONS, PLAIN_ICONS } from '../icons.js';

/* The menus' pictures, from the player's own disc. Nothing here is committed (data-licensing.md). */

export const ICON_PX = 128;
/* the room a picture may take, leaving a margin */
const FIT_PX = 120;

/** A texture on the icon square, as large as fits, centred; smoothed, its colour weighed by its alpha
 * so a clear texel's colour never shows at an edge. */
export function fitIcon(tex: RgbaImage): RgbaImage {
    const scale = FIT_PX / Math.max(tex.width, tex.height);
    const [left, top] = [(ICON_PX - tex.width * scale) / 2, (ICON_PX - tex.height * scale) / 2];
    const pixels = new Uint8Array(ICON_PX * ICON_PX * 4);
    const texel = (x: number, y: number, c: number): number =>
        x < 0 || y < 0 || x >= tex.width || y >= tex.height
            ? 0
            : (tex.pixels[(y * tex.width + x) * 4 + c] ?? 0);
    for (let py = 0; py < ICON_PX; py++) {
        for (let px = 0; px < ICON_PX; px++) {
            const [u, v] = [(px + 0.5 - left) / scale - 0.5, (py + 0.5 - top) / scale - 0.5];
            const [x, y] = [Math.floor(u), Math.floor(v)];
            const [fx, fy] = [u - x, v - y];
            const sum = [0, 0, 0, 0];
            for (const [dx, dy, share] of [
                [0, 0, (1 - fx) * (1 - fy)],
                [1, 0, fx * (1 - fy)],
                [0, 1, (1 - fx) * fy],
                [1, 1, fx * fy],
            ] as const) {
                const alpha = texel(x + dx, y + dy, 3) * share;
                for (let c = 0; c < 3; c++) sum[c] = (sum[c] ?? 0) + texel(x + dx, y + dy, c) * alpha;
                sum[3] = (sum[3] ?? 0) + alpha;
            }
            const [r = 0, g = 0, b = 0, a = 0] = sum;
            if (a > 0) pixels.set([r / a, g / a, b / a, a].map(Math.round), (py * ICON_PX + px) * 4);
        }
    }
    return { width: ICON_PX, height: ICON_PX, pixels };
}

const channel = (colour: number, c: number): number => (colour >> (16 - c * 8)) & 0xff;
const blend = (from: number, to: number, t: number): number => from + (to - from) * t;

/** A grey texture coloured as the menu's picture is: dark to light by its grey, then the corners'. */
export function colourIcon(tex: RgbaImage, how: Exclude<BottleIcon, { plain: string }>): RgbaImage {
    const pixels = tex.pixels.slice();
    const [tl, tr, bl, br] = how.corners;
    for (let y = 0; y < tex.height; y++) {
        for (let x = 0; x < tex.width; x++) {
            const [fx, fy] = [(x + 0.5) / tex.width, (y + 0.5) / tex.height];
            const at = (y * tex.width + x) * 4;
            for (let c = 0; c < 3; c++) {
                const grey = (pixels[at + c] ?? 0) / 255;
                const corner = blend(
                    blend(channel(tl, c), channel(tr, c), fx),
                    blend(channel(bl, c), channel(br, c), fx),
                    fy,
                );
                pixels[at + c] = Math.round((blend(channel(how.dark, c), channel(how.light, c), grey) * corner) / 255);
            }
        }
    }
    return { ...tex, pixels };
}

/** `top` drawn over `under`, each on its own icon square. */
export function layIcons(under: RgbaImage, top: RgbaImage): RgbaImage {
    guard(under.pixels.length === top.pixels.length, 'the pictures differ in size');
    const pixels = new Uint8Array(under.pixels.length);
    for (let i = 0; i < pixels.length; i += 4) {
        const [a, b] = [(top.pixels[i + 3] ?? 0) / 255, (under.pixels[i + 3] ?? 0) / 255];
        const alpha = a + b * (1 - a);
        if (alpha === 0) continue;
        for (let c = 0; c < 3; c++)
            pixels[i + c] = Math.round(
                ((top.pixels[i + c] ?? 0) * a + (under.pixels[i + c] ?? 0) * b * (1 - a)) / alpha,
            );
        pixels[i + 3] = Math.round(alpha * 255);
    }
    return { ...under, pixels };
}

/** Every icon the pack names. */
export function buildIcons(disc: GcDisc): AssetOutput[] {
    const archives = new Map<string, RarcFiles>();
    const texture = (archive: string, name: string): RgbaImage => {
        const files = archives.get(archive) ?? readArchive(disc.read(archive));
        archives.set(archive, files);
        return decodeBti(getArchiveFile(files, `timg/${name}.bti`));
    };
    const glass = fitIcon(texture(ITEM_ICONS, BOTTLE));
    const bottle = (how: BottleIcon): RgbaImage => {
        if ('plain' in how) return layIcons(glass, fitIcon(texture(ITEM_ICONS, how.plain)));
        return layIcons(fitIcon(colourIcon(texture(ITEM_ICONS, how.texture), how)), glass);
    };
    const all: Array<[string, RgbaImage]> = [
        ...[...PLAIN_ICONS].map(([id, s]): [string, RgbaImage] => [id, fitIcon(texture(s.archive, s.texture))]),
        ...Object.entries(BOTTLE_ICONS).map(([id, how]): [string, RgbaImage] => [id, bottle(how)]),
    ];
    return all.map(([id, icon]) => ({
        kind: 'image',
        id,
        ...icon,
        purpose: 'icon',
        encoding: { format: 'webp', lossless: true },
    }));
}
