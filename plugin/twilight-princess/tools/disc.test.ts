import fs from 'node:fs';
import { goalPinProblems, knownGoalPins, type InputFile, type LocationMeta } from '@mabelguide/sdk';
import { describe, expect, it } from 'vitest';
import { collectibles } from '../collection.js';
import { PLACES } from '../places.js';
import { HEARTS, heartPinId } from '../side/hearts.js';
import { POES, poePinId } from '../side/poes.js';
import { sideMissions } from '../side/missions.js';
import { placeNamed } from '../story/step.js';
import { walkthrough } from '../story/walkthrough.js';
import { openGcDisc } from '../../gamecube/disc.js';
import { getArchiveFile, readArchive } from '../../gamecube/rarc.js';
import { twilightPrincessExtractor } from './assets.js';
import { ChunkFile, parseStage } from './chunks.js';

/* On the player's own disc: sweeps every map, and names nothing of the game's here. */
const ISO = process.env.TWILIGHT_PRINCESS_ISO;
const WHOLE_DISC_TIMEOUT_MS = 180_000;

const discFile = (fd: number): InputFile => ({
    name: 'disc.iso',
    size: fs.fstatSync(fd).size,
    read: (at, length) => {
        const bytes = new Uint8Array(length);
        fs.readSync(fd, bytes, 0, length, at);
        return bytes;
    },
});

describe.runIf(ISO)('every map of the disc', () => {
    it(
        'TP-03, TP-04, TP-06, TP-07, TP-14, TP-19, TP-24: builds, with its pins on it and each of them one thing',
        () => {
            const fd = fs.openSync(ISO!, 'r');
            const file = discFile(fd);
            const extractor = twilightPrincessExtractor();
            const { assets, notes } = extractor.listAssets([file], 'folder');
            expect(notes).toEqual([]);
            /* the pictures, each with something drawn, then the maps */
            const [icons, ...maps] = assets;
            const pictures = extractor.buildAsset(icons!.id, [file]);
            expect(pictures.length).toBeGreaterThan(90);
            for (const p of pictures) {
                const isDrawn = p.kind === 'image' && p.pixels.some(v => v > 0);
                expect(isDrawn, JSON.stringify({ kind: p.kind })).toBe(true);
            }
            expect(maps).toHaveLength(PLACES.length);
            const placeIds = new Set(PLACES.map(p => p.id));
            const chests = new Map<string, string>();
            const all = new Set<string>();
            const goals: Array<{ locationId: string; pinId: string; label: string }> = [];
            for (const a of maps) {
                const location: LocationMeta | undefined = extractor
                    .buildAsset(a.id, [file])
                    .flatMap(o => (o.kind === 'location' ? [o.location] : []))[0];
                const layers = location?.map?.layers ?? [];
                expect(layers.length, a.id).toBeGreaterThan(0);
                /* no room and height is on two maps at once, so Link is on one */
                for (const l of layers)
                    for (const m of layers.filter(o => o !== l && o.rooms.some(r => l.rooms.includes(r))))
                        expect(l.yRange![0] >= m.yRange![1] || m.yRange![0] >= l.yRange![1], a.id).toBe(true);
                const pins = layers.flatMap(l => l.landmarks).filter(p => p.kind !== 'calibration');
                for (const l of layers) expect(new Set(l.landmarks.map(p => p.id)).size, l.id).toBe(l.landmarks.length);
                /* TP-07: a door has one mark on a map, though both its rooms list it */
                for (const l of layers) {
                    const doors = l.landmarks.filter(p => p.category === 'doors' && !p.goal);
                    const twins = doors.filter((d, i) =>
                        doors.slice(i + 1).some(o => o.label === d.label && Math.hypot(...d.world.map((v, k) => v - o.world[k]!)) <= 150),
                    );
                    expect(twins.map(d => d.id), l.id).toEqual([]);
                }
                /* a door between two rooms mapped apart is on both, the same door */
                for (const p of pins) expect(pins.find(q => q.id === p.id)).toEqual(p);
                for (const p of pins) all.add(`${a.id.slice('map.'.length)} ${p.id}`);
                goals.push(...pins.flatMap(p => (p.goal ? [{ ...p.goal, label: p.label }] : [])));
                expect(goalPinProblems(pins, knownGoalPins(walkthrough))).toEqual([]);
                for (const p of pins) {
                    if (p.opensPlace) expect(placeIds.has(p.opensPlace)).toBe(true);
                    if (p.category !== 'chests') continue;
                    const twin = chests.get(p.id);
                    expect(twin === undefined || twin === a.id, `${p.id} in ${twin} and ${a.id}`).toBe(true);
                    chests.set(p.id, a.id);
                }
            }
            expect(chests.size).toBeGreaterThan(200);
            /* TP-19: every spot a step ends at is on the map of its place */
            const named = knownGoalPins(walkthrough).flatMap(k => k.pinIds.map(id => `${k.locationId} ${id}`));
            const found = new Set(goals.map(g => `${g.locationId} ${g.pinId}`));
            expect(named.filter(n => !found.has(n))).toEqual([]);
            expect(named.length).toBeGreaterThan(80);
            /* TP-24: every row of the lists and every wolf has its pin, on the map of the place it names */
            const rows = collectibles().flatMap(s => s.entries ?? []);
            const pointed = [
                ...rows.flatMap(e => (e.pinId && e.locationId ? [`${e.locationId} ${e.pinId}`] : [])),
                ...sideMissions.flatMap(m => (m.pins ?? []).map(p => `${p.locationId} ${p.pinId}`)),
            ];
            expect(pointed.filter(p => !all.has(p))).toEqual([]);
            expect(pointed.length).toBeGreaterThan(140);
            /* and what a row leaves out, being in a hole with no name, is on that hole's own map */
            const holes = [...HEARTS.map(h => [h, heartPinId(h)] as const), ...POES.map(p => [p, poePinId(p.at[0], p.at[1])] as const)]
                .flatMap(([r, id]) => (r.under ? [`${placeNamed(r.in).id} ${id}`] : []));
            expect(holes).toHaveLength(6);
            expect(holes.filter(p => !all.has(p))).toEqual([]);
            fs.closeSync(fd);
        },
        WHOLE_DISC_TIMEOUT_MS,
    );

    it(
        'TP-21: a Poe waits for night in its row just where the disc marks it so',
        () => {
            const fd = fs.openSync(ISO!, 'r');
            const disc = openGcDisc(discFile(fd));
            /* an actor is its name (8 bytes), its parameters, where it is, then its three angles; a Poe's
             * switch is the parameters' second byte and its night mark the last angle's lowest bit (d_a_e_hp.cpp) */
            const [ACTOR_BYTES, SWITCH_AT, NIGHT_AT] = [0x20, 0x0a, 0x1d];
            const marks = new Map<string, Set<boolean>>();
            const paths = [...disc.files.keys()];
            for (const stage of new Set(PLACES.map(p => p.stage))) {
                const own = paths.filter(p => p.includes(`/${stage}/`));
                const settings = readArchive(disc.read(own.find(p => p.endsWith('STG_00.arc'))!));
                const { saveTable } = parseStage(getArchiveFile(settings, 'dzs/stage.dzs'));
                for (const path of own.filter(p => /\/R\d\d_00\.arc$/.test(p))) {
                    const file = new ChunkFile(getArchiveFile(readArchive(disc.read(path)), 'dzr/room.dzr'));
                    const tags = ['ACTR', ...[...'0123456789abcde'].map(l => `ACT${l}`)];
                    for (const at of tags.flatMap(t => file.entries(t, ACTOR_BYTES))) {
                        if (file.name(at) !== 'E_hp') continue;
                        const id = poePinId(saveTable, file.bytes.readUInt8(at + SWITCH_AT));
                        marks.set(id, (marks.get(id) ?? new Set()).add((file.bytes.readUInt8(at + NIGHT_AT) & 1) === 1));
                    }
                }
            }
            fs.closeSync(fd);
            const free = POES.filter(p => marks.has(poePinId(...p.at)));
            /* all but the four of Arbiter's Grounds, which are another kind */
            expect(free).toHaveLength(56);
            const wrong = free.filter(p => {
                const isNight = p.also?.includes('Night') === true;
                return [...marks.get(poePinId(...p.at))!].some(m => m !== isNight);
            });
            expect(wrong.map(p => p.name)).toEqual([]);
        },
        WHOLE_DISC_TIMEOUT_MS,
    );
});
