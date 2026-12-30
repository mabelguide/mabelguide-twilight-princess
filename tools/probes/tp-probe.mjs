#!/usr/bin/env node
/*
 * Compiles tp-probe.cpp against zeldaret/tp's headers (TP_DECOMP) with a clang that has the PowerPC
 * target (TP_CLANG) and prints plugin/twilight-princess/gamecube/fixtures/layout-GZ2E01.txt: where
 * the US disc's game keeps each field and global. Run it again with
 *     node tools/probes/tp-probe.mjs > plugin/twilight-princess/gamecube/fixtures/layout-GZ2E01.txt
 * gamecube/builds.test.ts holds the pack's tables to that file, and the file to the probe.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireLocalEnv } from '../local-env.mjs';

const PROBE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'tp-probe.cpp');
const GAME = 'GZ2E01';
/* the decomp's own include folders (configure.py's cflags_base), in its order */
const MSL = 'libs/PowerPC_EABI_Support';
const INCLUDES = [
    'include',
    'src',
    `${MSL}/MSL/MSL_C/MSL_Common/Include`,
    `${MSL}/MSL/MSL_C/MSL_Common_Embedded/Math/Include`,
    `${MSL}/MSL/MSL_C/PPC_EABI/Include`,
    `${MSL}/MSL/MSL_C++/MSL_Common/Include`,
    `${MSL}/Runtime/Inc`,
    'libs/JSystem/include',
    'libs/dolphin/include',
    'libs/dolphin/include/dolphin',
];
/* include/global.h's VERSION_GCN_USA */
const VERSION_GCN_USA = 0;
/* the decomp's library declares isnan outside std, where its headers look for it */
const PRELUDE = 'extern "C" int isnan(double);\nnamespace std { using ::isnan; }\n';
/* the one header the decomp names and doesn't have: nothing read here is laid out by it, and one
 * that was would fail to compile */
const MISSING_HEADERS = ['JSystem/JAudio2/JASDspInterface.h'];
const GLOBALS = {
    gameInfo: 'g_dComIfG_gameInfo',
    stayRoom: 'mStayNo__20dStage_roomControl_c',
    frames: 'g_Counter',
};

function compile(decomp, clang) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tp-probe-'));
    try {
        for (const header of MISSING_HEADERS) {
            fs.mkdirSync(path.dirname(path.join(dir, header)), { recursive: true });
            fs.writeFileSync(path.join(dir, header), '');
        }
        fs.writeFileSync(path.join(dir, 'prelude.h'), PRELUDE);
        const args = ['--target=powerpc-eabi', '-x', 'c++', '-std=c++14', '-fno-exceptions', '-fno-rtti'];
        args.push('-nostdinc', '-nostdinc++', '-w', `-DVERSION=${VERSION_GCN_USA}`, '-D__GEKKO__', '-DNDEBUG=1');
        /* private fields are read by name; access moves no field here */
        args.push('-Dprivate=public', '-Dprotected=public', '-include', path.join(dir, 'prelude.h'), `-I${dir}`);
        args.push(...INCLUDES.map(i => `-I${path.join(decomp, i)}`), '-S', '-o', path.join(dir, 'probe.s'), PROBE);
        execFileSync(clang, args, { stdio: ['ignore', 'ignore', 'pipe'] });
        return fs.readFileSync(path.join(dir, 'probe.s'), 'utf8');
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

const hex = n => `0x${n.toString(16)}`;

/** The layout file's text. */
export function probeLayout() {
    const decomp = requireLocalEnv('TP_DECOMP', "zeldaret/tp, the game's decompilation, for the layout probe");
    const clang = requireLocalEnv('TP_CLANG', 'a clang with the PowerPC target, for the layout probe');
    const rows = [...compile(decomp, clang).matchAll(/^(off|size|const)_(\w+):\n\s+\.long\s+(\d+)/gm)].map(
        ([, kind, name, value]) => `${kind} ${name.replaceAll('__', '.')} ${hex(Number(value))}`,
    );
    const symbols = fs.readFileSync(path.join(decomp, 'config', GAME, 'symbols.txt'), 'utf8');
    for (const [name, symbol] of Object.entries(GLOBALS)) {
        const found = new RegExp(`^${symbol} = \\.\\w+:0x([0-9A-F]+); // type:object size:0x([0-9A-F]+) `, 'm').exec(symbols);
        if (!found) throw new Error(`${symbol} isn't in ${GAME}'s symbols.txt`);
        rows.push(`global ${name} ${hex(parseInt(found[1], 16))} ${hex(parseInt(found[2], 16))}`);
    }
    const program = /^([0-9a-f]{40}) {2}build\/\w+\/framework\.dol$/m.exec(
        fs.readFileSync(path.join(decomp, 'config', GAME, 'build.sha1'), 'utf8'),
    );
    if (!program) throw new Error(`${GAME}'s build.sha1 names no framework.dol`);
    return `program ${GAME} ${program[1]}\n${rows.join('\n')}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.stdout.write(probeLayout());
