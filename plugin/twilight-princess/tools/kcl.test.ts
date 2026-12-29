import { describe, expect, it } from 'vitest';
import { floor, kclFile, plcFile, type FakeSurface, type FakeTri } from '../fixtures/fake-stage.js';
import { isGround, isWaterTop, parseCollision, parseSurfaces } from './kcl.js';

const read = (tris: FakeTri[], surfaces: FakeSurface[] = [{}]) =>
    parseCollision(kclFile(tris), parseSurfaces(plcFile(surfaces)));

describe("a room's collision", () => {
    it('gives back each triangle’s corners from its prism, flat or sloped', () => {
        const tris: FakeTri[] = [
            { corners: [[0, 0, 0], [0, 0, 300], [500, 0, 100]] },
            { corners: [[-900, 50, 20], [-800, 90, 400], [-200, 70, 30]] },
        ];
        const found = read(tris);
        expect(found).toHaveLength(2);
        found.forEach((t, i) =>
            [t.a, t.b, t.c].forEach((p, k) => {
                const [x, y, z] = tris[i]!.corners[k]!;
                expect(p.x).toBeCloseTo(x, 1);
                expect(p.y).toBeCloseTo(y, 1);
                expect(p.z).toBeCloseTo(z, 1);
            }),
        );
        expect(found[0]!.normalY).toBeCloseTo(1);
    });

    it('stands Link on what faces up and holds him, not on a wall, a pit or what he passes through', () => {
        const surfaces: FakeSurface[] = [{}, { ground: 4 }, { ground: 10 }, { through: true }, { ground: 8 }];
        const ground = surfaces.map((_, i) => read(floor(0, 0, 100, 100, 0, i), surfaces).every(isGround));
        expect(ground).toEqual([true, false, false, false, true]);
        const wall: FakeTri = { corners: [[0, 0, 0], [0, 100, 0], [100, 0, 0]] };
        expect(read([wall]).some(isGround)).toBe(false);
    });

    it('knows water, lava and an exit by their surface', () => {
        const [water, lava, exit] = read(
            [0, 1, 2].map(surface => floor(0, 0, 100, 100, 0, surface)[0]!),
            [{ water: true }, { material: 6 }, { exit: 3 }],
        );
        expect(isWaterTop(water!)).toBe(true);
        expect(lava!.surface.material).toBe(6);
        expect(exit!.surface.exitId).toBe(3);
        expect(water!.surface.exitId).toBe(0x3f);
    });

    it('refuses a file it can’t have read right', () => {
        expect(() => parseSurfaces(new Uint8Array(16))).toThrow('not a surface list');
        expect(() => parseCollision(new Uint8Array(4), [])).toThrow('too short');
        expect(() => read(floor(0, 0, 1000, 1000, 0, 2))).toThrow('has no surface 2');
    });
});
