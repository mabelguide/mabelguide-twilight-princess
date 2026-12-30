import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
    EVENT_BYTES,
    SAVE,
    SAVE_BYTES,
    SAVE_TABLES,
    STAGE_BITS,
    STAGE_BITS_BYTES,
    VISITED_BYTES,
    VISITED_TABLES,
} from '../save-block.js';
import { START_STAGE } from '../sample.js';
import { DUSKLIGHT_BUILDS } from './builds.js';

/*
 * The tables against the tools' own output: `symbols-*` is each release's symbol table (the names
 * read here), `offsets-*` is `offsetof` compiled against the Linux release's headers, `layouts-*`
 * the type stream of the Windows release's debug file. docs/dusklight-releases.md says how each is made.
 */
const fixture = (name: string): string[] =>
    readFileSync(new URL(`./fixtures/${name}.txt`, import.meta.url), 'utf8').split('\n');

/** A GUID as the program file holds it, which is how a running one is known: its first three numbers are little-endian. */
const guidBytes = (printed: string): string => {
    const [a = '', b = '', c = '', ...rest] = printed.split('-');
    /* an ELF's id is printed as its bytes, with no dashes */
    if (rest.length === 0) return printed;
    const swapped = [a, b, c].map(n => (n.match(/../g) ?? []).reverse().join(''));
    return [...swapped, ...rest].join('');
};

function symbols(name: string): { id: string; at: (pattern: RegExp) => number } {
    const lines = fixture(`symbols-${name}`);
    return {
        id: guidBytes(lines[0]!.split(' ')[2]!),
        at: pattern => {
            const found = lines.slice(1).filter(l => pattern.test(l));
            expect(found, String(pattern)).toHaveLength(1);
            return Number(found[0]!.split(' ')[0]);
        },
    };
}

const offsets = (name: string): ((field: string) => number) => {
    const lines = fixture(`offsets-${name}`);
    return field => Number(lines.find(l => l.startsWith(`${field} `))!.slice(field.length + 1));
};

/* `struct.member` in the layouts file */
const layouts = (name: string): ((struct: string, member: string) => number) => {
    const lines = fixture(`layouts-${name}`);
    return (struct, member) => {
        const from = lines.findIndex(l => l.startsWith(`sizeof(${struct}) `));
        expect(from, struct).toBeGreaterThan(0);
        if (member === 'sizeof') return Number(lines[from]!.split(' ')[1]);
        const end = lines.findIndex((l, i) => i > from && l.startsWith('sizeof('));
        const row = lines.slice(from + 1, end < 0 ? undefined : end).find(l => l.endsWith(` ${member}`));
        return Number(row!.trim().split(' ')[0]);
    };
};

describe('TP-01: what each release keeps where', () => {
    it('Windows 2.0.4 is known by the bytes in its file, not by the GUID as printed', () => {
        const windows = [...DUSKLIGHT_BUILDS].filter(([, build]) => build.os === 'windows').map(([id]) => id);
        /* read from the official program with the core's own PE reader, 2026-12-29 */
        expect(windows).toEqual(['89decd93e862844eb28a88d4f33c56a3']);
    });

    it.each(['manifest.json', 'support.json'])('%s names the same builds', file => {
        const text = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
        const named = new Set(text.match(/(?<="id": ")(?:[0-9a-f]{40}|[0-9a-f]{32})(?=")/g));
        expect([...named].sort()).toEqual([...DUSKLIGHT_BUILDS.keys()].sort());
    });

    it.each([...DUSKLIGHT_BUILDS])('%s: the globals are its own symbol table’s', (id, build) => {
        const s = symbols(`${build.version}-${build.os}`);
        expect(id).toBe(s.id);
        expect(build.globals).toEqual({
            gameInfo: s.at(/g_dComIfG_gameInfo/),
            stayRoom: s.at(/mStayNo/),
            frames: s.at(/g_Counter/),
            gameMode: s.at(/g_GameModeManager/),
        });
    });

    it.each([...DUSKLIGHT_BUILDS.values()].filter(b => b.os === 'linux'))(
        'Linux $version: the fields are where offsetof puts them',
        ({ version, gameInfo, actor }) => {
            const at = offsets(`${version}-linux`);
            expect(gameInfo).toEqual({
                save: at('save'),
                stageBits: at('memory(current stage bits)'),
                saveTable: at('dan.stageNo'),
                startStage: at('play.startStage'),
                player: at('play.player0'),
            });
            expect(START_STAGE).toMatchObject({ name: at('startStage.name'), layer: at('startStage.layer') });
            expect(actor).toMatchObject({
                name: at('actor.name'),
                pos: at('actor.current.pos'),
                room: at('actor.current.roomNo'),
                /* a csXyz: x, y, z, two bytes each */
                shapeAngleY: at('actor.shape_angle') + 2,
            });
            expect(SAVE_BYTES).toBe(at('sizeof(dSv_save_c)'));
            expect(SAVE.events - SAVE.visited).toBe(VISITED_TABLES * VISITED_BYTES);
            /* the player's part of the save is its start */
            expect(at('player.statusA.wallet') - at('save.statusA.selectEquip') + at('save')).toBe(6);
            expect(SAVE).toEqual({
                maxLife: at('save.statusA.maxLife') - at('save'),
                life: at('save.statusA.life') - at('save'),
                rupee: at('save.statusA.rupee') - at('save'),
                maxOil: at('player.statusA.oilMax'),
                oil: at('player.statusA.oil'),
                clothes: at('save.statusA.selectEquip') - at('save'),
                wallet: at('player.statusA.wallet'),
                slots: at('player.items'),
                gotItems: at('player.gotItems'),
                arrows: at('player.count.arrows'),
                bombs: at('player.count.bombs'),
                seeds: at('player.count.seeds'),
                arrowsMax: at('player.itemMax'),
                fusedShadows: at('player.collect.crystal'),
                mirrorShards: at('player.collect.mirror'),
                poeSouls: at('player.collect.poes'),
                letters: at('player.letters.got'),
                fish: at('player.fish.count'),
                stageBits: at('save.stageBits') - at('save'),
                /* the rooms walked in fill the space from the stages' bits to the flags */
                visited: at('save.stageBits') - at('save') + SAVE_TABLES * at('sizeof(dSv_memory_c)'),
                events: at('save.events') - at('save'),
            });
            expect(STAGE_BITS).toEqual({
                tbox: at('memBit.tbox'),
                switches: at('memBit.switch'),
                keys: at('memBit.keyNum'),
                dungeonItems: at('memBit.dungeonItem'),
            });
            expect(STAGE_BITS_BYTES).toBe(at('sizeof(dSv_memory_c)'));
        },
    );

    it('Windows 2.0.4: the fields are where its debug file puts them', () => {
        const at = layouts('2.0.4-windows');
        const { gameInfo, actor } = [...DUSKLIGHT_BUILDS.values()].find(b => b.os === 'windows')!;
        const play = at('dComIfG_inf_c', 'play');
        const current = at('fopAc_ac_c', 'current');
        expect(gameInfo).toEqual({
            save: at('dSv_info_c', 'mSavedata'),
            stageBits: at('dSv_info_c', 'mMemory'),
            saveTable: at('dSv_info_c', 'mDan') + at('dSv_danBit_c', 'mStageNo'),
            startStage: play + at('dComIfG_play_c', 'mStartStage'),
            player: play + at('dComIfG_play_c', 'mPlayerInfo'),
        });
        expect(actor).toMatchObject({
            name: at('base_process_class', 'name'),
            pos: current + at('actor_place', 'pos'),
            room: current + at('actor_place', 'roomNo'),
            shapeAngleY: at('fopAc_ac_c', 'shape_angle') + 2,
        });
        expect(START_STAGE.layer).toBe(at('dStage_startStage_c', 'mLayer'));
        expect(SAVE_BYTES).toBe(at('dSv_save_c', 'sizeof'));
        const player = (part: string, struct: string, member: string): number =>
            at('dSv_save_c', 'mPlayer') + at('dSv_player_c', part) + at(struct, member);
        const status = (member: string): number => player('mPlayerStatusA', 'dSv_player_status_a_c', member);
        const counts = (member: string): number => player('mItemRecord', 'dSv_player_item_record_c', member);
        const collect = (member: string): number => player('mCollect', 'dSv_player_collect_c', member);
        expect(SAVE).toEqual({
            maxLife: status('mMaxLife'),
            life: status('mLife'),
            rupee: status('mRupee'),
            maxOil: status('mMaxOil'),
            oil: status('mOil'),
            clothes: status('mSelectEquip'),
            wallet: status('mWalletSize'),
            slots: player('mItem', 'dSv_player_item_c', 'mItems'),
            gotItems: player('mGetItem', 'dSv_player_get_item_c', 'mItemFlags'),
            arrows: counts('mArrowNum'),
            bombs: counts('mBombNum'),
            seeds: counts('mPachinkoNum'),
            arrowsMax: player('mItemMax', 'dSv_player_item_max_c', 'mItemMax'),
            fusedShadows: collect('mCrystal'),
            mirrorShards: collect('mMirror'),
            poeSouls: collect('mPohNum'),
            letters: player('mLetterInfo', 'dSv_letter_info_c', 'mLetterGetFlags'),
            fish: player('mFishingInfo', 'dSv_fishing_info_c', 'mFishCount'),
            stageBits: at('dSv_save_c', 'mSave'),
            visited: at('dSv_save_c', 'mSave2'),
            events: at('dSv_save_c', 'mEvent') + at('dSv_event_c', 'mEvent'),
        });
        expect(EVENT_BYTES).toBe(at('dSv_event_c', 'sizeof'));
        expect(STAGE_BITS).toEqual({
            tbox: at('dSv_memBit_c', 'mTbox'),
            switches: at('dSv_memBit_c', 'mSwitch'),
            keys: at('dSv_memBit_c', 'mKeyNum'),
            dungeonItems: at('dSv_memBit_c', 'mDungeonItem'),
        });
    });
});
