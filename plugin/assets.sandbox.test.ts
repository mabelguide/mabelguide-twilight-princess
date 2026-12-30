import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildPlugin } from '@mabelguide/sdk/build';
import { AssetSandbox, InputSet, loadQuickJs, readPluginManifest } from '@mabelguide/sdk/host';
import { expect, it } from 'vitest';
import { fakeDisc, floor, stageFiles } from './twilight-princess/fixtures/fake-stage.js';
import { GAME_ID } from './twilight-princess/game-id.js';

/* Building the bundle and starting the sandbox ran past vitest's 5 s default under load in
 * mabelguide-n64 (2026-12-06): this test gets room for its own work. */
const BUILD_AND_SANDBOX_TIMEOUT_MS = 30_000;
/*
 * A clock that never moves: this test isn't about the sandbox's time budgets, and on the real
 * clock a load slow on a loaded machine was cut off as over its budget (2026-12-18). The core
 * holds each budget with its own test. Your extractor here must end by itself.
 */
const stillClock = (): number => 0;

/* a made-up disc of one place */
const disc = fakeDisc(stageFiles('F_SP00', { 0: { tris: floor(0, 0, 3000, 3000) } }));

/* The extractor as the core runs it: bundled, in the asset sandbox, reading the player's files by
 * range (mabelguide-timesplitters2's pattern). */
it(
    'TP-03: lists and builds a map in the sandbox from the disc image',
    async () => {
        const out = fs.mkdtempSync(path.join(os.tmpdir(), 'twilight-princess-assets-'));
        await buildPlugin({ srcDir: path.resolve(__dirname), outDir: out, testedWith: ['test'] });
        const read = readPluginManifest(out);
        if ('problem' in read) throw new Error(read.problem);
        const assetsFile = read.manifest.assets?.file;
        if (assetsFile === undefined) throw new Error('the build made no assets bundle');

        const gameDir = fs.mkdtempSync(path.join(os.tmpdir(), 'twilight-princess-files-'));
        const discPath = path.join(gameDir, 'game.iso');
        fs.writeFileSync(discPath, disc);
        const inputs = new InputSet([discPath], gameDir);
        const sandbox = new AssetSandbox(await loadQuickJs(), {
            name: 'twilight-princess',
            code: fs.readFileSync(path.join(out, assetsFile), 'utf8'),
            inputs,
            log: () => {},
            now: stillClock,
        });
        try {
            expect(sandbox.games()).toEqual([GAME_ID]);
            expect(sandbox.list(GAME_ID, 'folder').assets).toEqual([
                { id: 'map.ordon-ranch', label: 'Map: Ordon Ranch', locations: ['ordon-ranch'] },
            ]);
            const { outputs } = sandbox.build(GAME_ID, 'map.ordon-ranch');
            expect(outputs.map(o => `${o.kind}:${o.id}`)).toEqual(['floorplan:ordon-ranch', 'location:ordon-ranch']);
        } finally {
            sandbox.dispose();
            inputs.close();
        }
    },
    BUILD_AND_SANDBOX_TIMEOUT_MS,
);
