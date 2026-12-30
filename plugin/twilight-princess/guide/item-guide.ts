/*! Derived from zeldaret/tp (CC0-1.0): what each thing does in the game's own functions for it (d_a_alink and its .inc files, d_a_boomerang.cpp, d_menu_ring.cpp, d_save.cpp) */
import type { Condition, ReferenceEntry, ReferenceSection } from '@mabelguide/sdk';
import { BAG_SLOTS, BOTTLE_SLOTS, bagId, bottleId } from '../items.js';

/*
 * What each thing Link has does: an entry is there once it is held, so nothing of a thing to come is
 * told. Never where it is found: Items' lists say that, in the original game alone.
 */

interface Guide {
    readonly id: string;
    readonly title: string;
    readonly summary: string;
    readonly rows?: ReferenceEntry['rows'];
    /** held when any of these is; the entry's own id left out */
    readonly held?: readonly string[];
    /** the picture of a thing with several slots in Items, none of which is it */
    readonly icon?: string;
}
const holdsAny = (ids: readonly string[]): Condition => ({ any: ids.map(has => ({ has })) });
const BOTTLES = BOTTLE_SLOTS.map((_, i) => bottleId(i + 1));
const BAGS = BAG_SLOTS.map((_, i) => bagId(i + 1));
const entry = ({ id, title, summary, rows, held = [id], icon }: Guide): ReferenceEntry => {
    const isHeld = holdsAny(held);
    return { id: `item-${id}`, title, ...(icon ? { icon } : { item: id }), summary, ...(rows ? { rows } : {}), when: isHeld, done: isHeld };
};
const it = (id: string, title: string, summary: string): Guide => ({ id, title, summary });

const GUIDES: readonly Guide[] = [
    it('clawshot', 'Clawshot', 'Fires a claw on a chain. It pulls you to gratings, vines and targets, and brings small things and some foes to you.'),
    it('double-clawshots', 'Double Clawshots', 'One for each hand: while you hang from the first, fire the other and go on without touching the ground.'),
    it('dominion-rod', 'Dominion Rod', 'Throws a light into an empty statue. It then walks as you walk, and a big one swings its hammer when you swing the rod.'),
    it('ball-and-chain', 'Ball and Chain', 'Hold to swing it round, let go to throw. It breaks ice and armour, and few foes stand up to one hit. You walk slowly with it in hand.'),
    it('spinner', 'Spinner', 'A top to ride. It holds to the rails in walls, floats over soft sand and turns the slots it fits. Its own button or the sword’s gets you off.'),
    {
        ...it('bow', "Hero's Bow", 'Hold to aim, let go to shoot.'),
        rows: [{ label: 'With bombs', detail: 'Join them to the arrows on the item ring for a shot that blows up.', revealWhen: holdsAny(BAGS) }],
    },
    it('iron-boots', 'Iron Boots', 'Heavy as you like: you sink in water, stand firm when pushed, weigh a switch down and walk on magnetic iron. The same button takes them off.'),
    it('gale-boomerang', 'Gale Boomerang', 'Flies on a wind that turns vanes, puts fires out and carries small things back. Hold to aim, and mark up to five things for it to visit in turn.'),
    it('lantern', 'Lantern', 'Lights torches, burns webs and shows the way in the dark. It burns oil the whole time it is lit, so put it out when you can see.'),
    it('slingshot', 'Slingshot', 'Shoots seeds a fair way. Good for things that hang and small things that fly; a big foe barely feels it.'),
    {
        ...it('fishing-rod', 'Fishing Rod', 'Cast into any water, from the bank too.'),
        rows: [{ label: 'With bait', detail: 'Join what a bottle holds to it on the item ring for a better bite.', revealWhen: holdsAny(BOTTLES) }],
    },
    it('coral-earring', 'Coral Earring', 'A hook on the rod. One kind of fish will take nothing else.'),
    it('hawkeye', 'Hawkeye', 'Looks a long way off. Joined to the bow on the item ring, it aims as far.'),
    it('aurus-memo', "Auru's Memo", 'A note to show. Fyer, who runs the cannon by the lake, will know what it asks.'),
    it('asheis-sketch', "Ashei's Sketch", 'A drawing to show round. Someone who knows fish can put a name to what it holds.'),
    it('ooccoo', 'Ooccoo', 'Takes you out of a dungeon and minds the spot. Her son, outside, brings you back to it.'),
    it('ooccoo-jr', 'Ooccoo Jr.', 'Brings you back to his mother, at the spot in the dungeon where you left her.'),
    it('ancient-sky-book', 'Ancient Sky Book', 'A book in the old writing of the sky, with letters missing. Each is under an owl of stone that the Dominion Rod can move.'),
    it('filled-sky-book', 'Filled Sky Book', 'Every letter is in its place. Shad can read the words out.'),
    it('renados-letter', "Renado's Letter", 'For Telma, at her bar in Castle Town.'),
    it('invoice', 'Invoice', 'A bill for the doctor in Castle Town.'),
    it('wooden-statue', 'Wooden Statue', 'A carving Ilia once had. Show it to her.'),
    it('ilias-charm', "Ilia's Charm", 'Ilia’s own. Bring it back to her.'),
    it('horse-call', 'Horse Call', 'Calls your horse to you wherever a horse can go.'),
    {
        id: 'bottles',
        icon: 'empty-bottle',
        title: 'Bottles',
        summary: 'Scoop up what you find, or have a shop fill one. An empty bottle can hold any of these.',
        held: BOTTLES,
        rows: [
            { label: 'Red Potion, Red Chu Jelly', detail: 'Fills eight hearts.' },
            { label: 'Blue Potion, Blue Chu Jelly, Hot Springwater', detail: 'Fills every heart. The springwater cools, and is then plain water.' },
            { label: 'Milk', detail: 'Fills three hearts, twice.' },
            { label: 'Soup', detail: 'Two hearts while it is simple, four when good, eight at its best.' },
            { label: 'Fairy', detail: 'Lets you up again, once, when your last heart goes.' },
            { label: 'Rare Chu Jelly, Great Fairy’s Tears', detail: 'Fills every heart, and your sword hits harder for a while.' },
            { label: 'Purple Chu Jelly, Nasty Soup', detail: 'A gamble: it may heal you or hurt you.' },
            { label: 'Black Chu Jelly', detail: 'Costs you a heart.' },
            { label: 'Lantern Oil, Yellow Chu Jelly', detail: 'Fills the lantern.' },
            { label: 'Worm, Bee Larva', detail: 'Bait for the fishing rod.' },
        ],
    },
    {
        id: 'bombs',
        icon: 'bomb-bag',
        title: 'Bombs',
        summary: 'A bag holds one kind at a time. Set it down or throw it; joined to the bow, the arrow carries it.',
        held: BAGS,
        rows: [
            { label: 'Bombs', detail: 'Go off after a moment. Water puts them out.' },
            { label: 'Water Bombs', detail: 'The same, and they work under water too.', revealWhen: holdsAny(BAGS.map(bag => `${bag}-water-bombs`)) },
            { label: 'Bomblings', detail: 'Walk off the way you face, and go off at the first thing they meet.', revealWhen: holdsAny(BAGS.map(bag => `${bag}-bomblings`)) },
        ],
    },
    it('wooden-sword', 'Wooden Sword', 'For practice. It hits as a sword does, with less behind it.'),
    it('ordon-sword', 'Ordon Sword', 'Made in the village, and good for most of what you meet.'),
    it('master-sword', 'Master Sword', 'Cuts deeper than the village’s sword, and some foes feel no other.'),
    it('light-sword', 'Master Sword, filled with light', 'It cuts as deep as before, and clears black fog at a swing.'),
    it('ordon-shield', 'Ordon Shield', 'Wood, so fire burns it away. Take it off your arm where things burn.'),
    it('wooden-shield', 'Wooden Shield', 'Wood, so fire burns it away. Shops sell another.'),
    it('hylian-shield', 'Hylian Shield', 'Metal: no fire harms it.'),
    it('heros-clothes', "Hero's Clothes", 'Green cloth and mail. Nothing hurts you more in it, or less.'),
    it('zora-armor', 'Zora Armor', 'Breathe and swim under water. Fire and ice hurt ten times as much in it, so change once you are dry.'),
    it('magic-armor', 'Magic Armor', 'A hit costs rupees, not hearts, and wearing it costs a few all the time. With none left it is only heavy.'),
    it('shadow-crystal', 'Shadow Crystal', 'With it Midna turns you into a wolf and back, wherever nobody is near to see.'),
    it('wallet', 'Wallet', 'Holds 300 rupees. Dusklight’s Bigger Wallets setting makes it 500.'),
    it('big-wallet', 'Big Wallet', 'Holds 600 rupees. Dusklight’s Bigger Wallets setting makes it 1,000.'),
    it('giant-wallet', 'Giant Wallet', 'Holds 1,000 rupees. Dusklight’s Bigger Wallets setting makes it 2,000.'),
];

export const ITEM_GUIDE: ReferenceSection = {
    id: 'item-guide',
    title: 'Items',
    badge: '',
    intro: 'What each thing you have does. More come as you find them.',
    entries: GUIDES.map(entry),
};
