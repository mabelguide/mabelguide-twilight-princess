import { describe, expect, it } from 'vitest';
import type { RgbaImage } from '../../gamecube/bti.js';
import { colourIcon, fitIcon, ICON_PX, layIcons } from './icons.js';

const flat = (width: number, height: number, rgba: readonly number[]): RgbaImage => ({
    width,
    height,
    pixels: Uint8Array.from({ length: width * height * 4 }, (_, i) => rgba[i % 4] ?? 0),
});
const at = (img: RgbaImage, x: number, y: number): number[] => [
    ...img.pixels.subarray((y * img.width + x) * 4, (y * img.width + x) * 4 + 4),
];

describe('TP-14: a picture of the disc as an icon', () => {
    it('fills the square but for a margin, centred, whichever way it is long', () => {
        const wide = fitIcon(flat(48, 24, [200, 100, 50, 255]));
        expect([wide.width, wide.height]).toEqual([ICON_PX, ICON_PX]);
        expect(at(wide, 64, 64)).toEqual([200, 100, 50, 255]);
        expect(at(wide, 64, 20)[3]).toBe(0);
        expect(at(wide, 1, 64)[3]).toBe(0);
        const tall = fitIcon(flat(24, 48, [200, 100, 50, 255]));
        expect(at(tall, 64, 20)).toEqual([200, 100, 50, 255]);
        expect(at(tall, 20, 64)[3]).toBe(0);
    });
    it('never lets a clear texel colour an edge', () => {
        const tex = flat(2, 1, [255, 0, 0, 255]);
        tex.pixels.set([0, 255, 0, 0], 4);
        const seen = [...Array(ICON_PX).keys()].map(x => at(fitIcon(tex), x, 64)).filter(p => (p[3] ?? 0) > 0);
        expect(seen.length).toBeGreaterThan(40);
        expect(seen.every(p => p[0] === 255 && p[1] === 0)).toBe(true);
    });
    it('colours a grey from dark to light, then by the corners, and keeps its alpha', () => {
        const how = { texture: '', dark: 0x000000, light: 0xffffff, corners: [0xff0000, 0xff0000, 0x0000ff, 0x0000ff] } as const;
        const img = colourIcon(flat(1, 2, [255, 255, 255, 90]), how);
        expect([at(img, 0, 0), at(img, 0, 1)]).toEqual([
            [191, 0, 64, 90],
            [64, 0, 191, 90],
        ]);
        const dark = colourIcon(flat(1, 1, [0, 0, 0, 255]), { ...how, dark: 0x102030, corners: [0xffffff, 0xffffff, 0xffffff, 0xffffff] });
        expect(at(dark, 0, 0)).toEqual([0x10, 0x20, 0x30, 255]);
    });
    it('lays one over another by its alpha', () => {
        const under = flat(1, 1, [0, 0, 200, 255]);
        expect(at(layIcons(under, flat(1, 1, [200, 0, 0, 0])), 0, 0)).toEqual([0, 0, 200, 255]);
        expect(at(layIcons(under, flat(1, 1, [200, 0, 0, 255])), 0, 0)).toEqual([200, 0, 0, 255]);
        expect(at(layIcons(flat(1, 1, [0, 0, 0, 0]), flat(1, 1, [200, 0, 0, 128])), 0, 0)).toEqual([200, 0, 0, 128]);
        expect(() => layIcons(under, flat(2, 1, [0, 0, 0, 0]))).toThrow('differ in size');
    });
});
