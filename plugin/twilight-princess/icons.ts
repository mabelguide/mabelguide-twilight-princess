/*! Derived from zeldaret/tp (CC0-1.0): each item's texture (d_item_data.cpp's item_resource) and how a bottle's contents are coloured (d_meter2_info.cpp's set1stColor) */
import { BUGS, FISH, bugIcon, fishIcon } from './collection.js';

/*
 * The pictures the game's own menus draw, by the icon ids the pack names. Only file names and
 * colours are here: the pictures are built on the player's PC from their disc (tools/icons.ts).
 */

export const ITEM_ICONS = 'res/Layout/itemicon.arc';
export const FISH_ICONS = 'res/Layout/fishres.arc';
export const COLLECTION_ICONS = 'res/Layout/clctres.arc';
/** Every archive the pictures come from. */
export const ICON_ARCHIVES = [ITEM_ICONS, FISH_ICONS, COLLECTION_ICONS] as const;

/** Icon id → the texture's file name in the item archive. */
export const ICON_TEXTURES: Readonly<Record<string, string>> = {
    clawshot: 'tt_hook_shot_01',
    'double-clawshots': 'im_w_hookshot_48',
    'dominion-rod': 'im_copy_rod_48',
    'ball-and-chain': 'im_ironball_48',
    spinner: 'im_sppiner_48',
    bow: 'tt_bow_06',
    'iron-boots': 'im_magne_boots_06',
    'gale-boomerang': 'tt_boomerang_05',
    lantern: 'tt_kantera_48',
    slingshot: 'st_pachinko',
    'fishing-rod': 'im_fishing_48',
    'coral-earring': 'im_sango_mimikazari_48',
    hawkeye: 'st_hawkeye',
    note: 'im_kakioki_48',
    ooccoo: 'im_obachan_48',
    'ooccoo-jr': 'im_musuko_48',
    'sky-book': 'o_gd_komonsho',
    letter: 'st_len_letter',
    invoice: 'st_bill',
    'wooden-statue': 'st_figure',
    'ilias-charm': 'st_pendant',
    'bomb-bag': 'st_bompoach_lv1',
    'giant-bomb-bag': 'st_bompoach_lv2',
    bombs: 'im_bom_normal_48',
    'water-bombs': 'im_bom_suichu_48',
    bomblings: 'im_bom_mushi_48',
    'wooden-sword': 'im_kinobou_48',
    'ordon-sword': 'tt_kokirinoken_s3_tc',
    'master-sword': 'ni_mastersword_48',
    'ordon-shield': 'ttdelunotate_s3_tc',
    'wooden-shield': 'ni_kinotate_48',
    'hylian-shield': 'ni_hairianotate_48',
    'heros-clothes': 'tt_itumonofuku_s3tc',
    'zora-armor': 'ni_zouranofuku_48',
    'magic-armor': 'ni_magicarmor_48',
    wallet: 'ni_saifu1_48',
    'big-wallet': 'ni_saifu2_48',
    'giant-wallet': 'ni_saifu3_48',
    quiver: 'ni_yadutu1_48',
    'big-quiver': 'ni_yadutu2_48',
    'giant-quiver': 'ni_yadutu3_48',
    'heart-piece': 'o_heart_kakera_48',
    'poe-soul': 'ni_item_icon_pou',
    'small-key': 'tt_key_normal_48',
    'dungeon-map': 'tt_map_48',
    compass: 'tt_kmps_48',
    'big-key': 'im_item_icon_boss_key_48',
    scroll: 'ni_item_icon_makimono',
    'empty-bottle': 'im_bottle',
};

const BUG_TEXTURES: Readonly<Record<string, string>> = {
    ant: 'ari',
    dayfly: 'kagero',
    beetle: 'kabuto',
    mantis: 'kamakiri',
    'stag-beetle': 'kuwagata',
    'pill-bug': 'dangomushi',
    butterfly: 'chocho',
    ladybug: 'tentomushi',
    snail: 'katatumuri',
    phasmid: 'nanahushi',
    grasshopper: 'batta',
    dragonfly: 'tonbo',
};
const FISH_TEXTURES: Readonly<Record<string, string>> = {
    bass: 'yr_icon_bass',
    loach: 'yr_icon_dojou',
    pike: 'yr_icon_pike',
    catfish: 'yr_icon_catfish',
    reekfish: 'yr_icon_nioimasu',
    greengill: 'yr_icon_bluegil',
};

export interface IconSource {
    readonly archive: string;
    readonly texture: string;
}
const named = (texts: Readonly<Record<string, string>>, id: string): string => {
    const name = texts[id];
    if (name === undefined) throw new Error(`twilight-princess: no texture is named for ${id}`);
    return name;
};

/** Every icon that is one texture as it is on the disc. */
export const PLAIN_ICONS: ReadonlyMap<string, IconSource> = new Map([
    ...Object.entries(ICON_TEXTURES).map(([id, texture]): [string, IconSource] => [id, { archive: ITEM_ICONS, texture }]),
    ...BUGS.flatMap(({ id }): Array<[string, IconSource]> => {
        const stem = named(BUG_TEXTURES, id);
        return [
            [bugIcon(id, 'male'), { archive: ITEM_ICONS, texture: `${stem}_osu_00` }],
            [bugIcon(id, 'female'), { archive: ITEM_ICONS, texture: `${stem}_mesu_00` }],
        ];
    }),
    ...FISH.map(({ id }): [string, IconSource] => [
        fishIcon(id),
        { archive: FISH_ICONS, texture: named(FISH_TEXTURES, id) },
    ]),
    /* the envelope the Collection screen shows for them all; `letter` is Renado's own */
    ['letters', { archive: COLLECTION_ICONS, texture: 'ni_item_icon_letter' }],
]);

export const BOTTLE = 'im_bottle';

/** A bottle's contents: a grey texture coloured from `dark` to `light`, then by the four corners
 * (top left, top right, bottom left, bottom right), 0xRRGGBB each; `plain` is coloured already. */
export type BottleIcon =
    | { readonly plain: string }
    | {
          readonly texture: string;
          readonly dark: number;
          readonly light: number;
          readonly corners: readonly [number, number, number, number];
      };

const FULL = 'im_bottle_nakami';
const HALF = 'im_bottle_nakami_half';
const SOUP = 'im_bottle_nakami_nakami_soup';
const W = 0xffffff;
const liquid = (
    dark: number,
    light: number,
    corners: readonly [number, number, number, number],
    texture = FULL,
): BottleIcon => ({ texture, dark, light, corners });

const RED = liquid(0x320000, 0xffd2aa, [0xff78af, 0xffff73, 0xff0000, 0xff9600]);
const GREEN = liquid(0x007f00, 0xeff5c9, [0x5cb416, 0xffff2a, 0x3c3250, 0x554200]);
const BLUE = liquid(0x00007f, 0xb0ffff, [0xa4ff00, 0x98ff00, 0x000074, 0x6148ff]);
const YELLOW = liquid(0x553714, 0xffffd7, [0xffff00, W, 0x468700, 0xaf9123]);
const WATER = liquid(0x6e6e6e, 0xf5f5ff, [W, W, 0x5ab4b4, 0xe6faff]);
const MILK = [0xffffff, 0xffffff, 0xfac89b, 0xffffaa] as const;

export const BOTTLE_ICONS: Readonly<Record<string, BottleIcon>> = {
    'red-potion': RED,
    'magic-potion': GREEN,
    'blue-potion': BLUE,
    milk: liquid(0xaf9b6e, 0xfffff0, MILK),
    'half-milk': liquid(0xaa9b6e, 0xfffff0, MILK, HALF),
    'lantern-oil': YELLOW,
    water: WATER,
    'hot-springwater': WATER,
    'simple-soup': liquid(0xff5800, 0xffffc2, [W, W, W, W]),
    'good-soup': liquid(0x6c3e00, 0xff9d00, [W, W, W, W], SOUP),
    'superb-soup': liquid(0x6c3e00, 0xff9d00, [W, W, W, W], SOUP),
    'nasty-soup': liquid(0x000000, 0xc8c8c8, [W, W, 0x000000, 0x000000]),
    fairy: { plain: 'im_navi_try_00_07' },
    'fairys-tears': liquid(0x000000, 0xffffff, [0xffa0ff, 0xffa0ff, 0xe000e0, 0xe000e0]),
    worm: { plain: 'im_bottle_mimizu' },
    'bee-larva': { plain: 'im_bottle_hatchinoko' },
    'red-chu-jelly': RED,
    'blue-chu-jelly': BLUE,
    'green-chu-jelly': GREEN,
    'yellow-chu-jelly': YELLOW,
    'purple-chu-jelly': liquid(0x000022, 0xd7cff5, [0xc9b4ff, 0xffff39, 0x3c3250, 0x3c094e]),
    'rare-chu-jelly': liquid(0x2b1822, 0xffff33, [0x3c0a00, 0xffff00, 0xffff00, 0xba9800]),
    'black-chu-jelly': liquid(0x000000, 0xc8c8c8, [W, W, 0x000000, 0x000000]),
};
