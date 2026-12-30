/*! Derived from zeldaret/tp (CC0-1.0): which moment raises each story flag (d_save_event_bit_labels, d_msg_flow.cpp and the actors that call dComIfGs_onEventBit) */
import { been, bigKeyGot, bossFell, relicGot, switchOn } from '../save-flags.js';
import { BOSS_ROOM, DUNGEON, event, got, ITEM, ROOMS_OF, type StoryChapter } from './step.js';

const CITY = 'City in the Sky';
const PALACE = 'Palace of Twilight';
const CASTLE = 'Hyrule Castle';
/** The palace's own numbers for its rooms. */
/** What each of the two phantoms raises as it dies (d_a_e_pz.cpp); the door out of its room opens by it. */
const FIRST_PHANTOM_BEATEN = 0x64;
const SECOND_PHANTOM_BEATEN = 0x65;
const THRONE_ROOM = 10;

/** One of the six statues that hide a letter of the old writing, by its own bit. */
const statue = (id: string, no: number, title: string, text: string, place: string, room: number, layer?: string) => ({
    id: `sky-letter-${id}`,
    title,
    text,
    done: [event(no), got(ITEM.filledSkyBook)],
    needs: ['dominion-rod'],
    isLoose: true as const,
    goal: { in: place, label: 'Owl statue', at: { thing: 'TagStat', room, ...(layer === undefined ? {} : { layer }) } },
});

/** From Ilia's lost memory to the end. */
export const SKY_CHAPTERS: readonly StoryChapter[] = [
    {
        id: 'lost-memory',
        title: 'What Ilia forgot',
        place: "Renado's Sanctuary",
        steps: [
            {
                id: 'renados-letter',
                title: 'Ask Renado about Ilia',
                text: 'The rod has gone dull. Shad, one of Telma’s friends, is in Kakariko too, under the sanctuary. Renado thinks Ilia’s memory can be brought back, and gives you a letter for Telma.',
                done: [got(ITEM.renadosLetter), event(0x0f80)],
                goal: { in: "Renado's Sanctuary", label: 'Renado', at: { thing: 'Len', room: 0, layer: '2' } },
            },
            {
                id: 'invoice',
                title: 'Take the letter to Telma',
                text: 'Telma remembers who saw Ilia first, and hands you a bill to pass on to the doctor.',
                done: [got(ITEM.invoice), event(0x2180)],
                goal: { in: "Telma's Bar", label: 'Telma', at: { thing: 'The', room: 5, layer: '4' } },
            },
            {
                id: 'doctor',
                title: 'Hand the doctor the bill',
                text: 'The Doctor at Castle Town’s Medical Clinic is little help. The real clue is spilt medicine behind a box in the back room: sniff it as a wolf and track it across town.',
                done: [event(0x2710)],
                goal: { in: 'Medical Clinic', label: 'Doctor', at: { thing: 'Doc', room: 2 } },
            },
            {
                id: 'ask-louise',
                title: 'Ask Louise about the carving',
                text: 'The scent ends at Louise, the cat by Telma’s Bar. As a wolf you can talk: dogs of bone took the wooden carving, outside the town after dark.',
                done: [event(0x2102)],
                goal: { in: 'Castle Town', label: 'Louise', at: { thing: 'Peru', room: 3, layer: '2' } },
            },
            {
                id: 'wooden-statue',
                title: 'Win the carving back by night',
                text: 'Go out of the town’s gate nearest the bar and wait for night. Stay by the road until the bone dogs dig themselves up, beat them all, and the Wooden Statue is left behind.',
                done: [got(ITEM.woodenStatue), event(0x2204)],
                place: 'Outside Castle Town, south',
            },
            {
                id: 'show-statue',
                title: 'Show Ilia the carving',
                text: 'Ilia is with Renado in the sanctuary. The Gorons there know the carving’s makers: a hidden village past the Bridge of Eldin.',
                done: [event(0x2340)],
                goal: { in: "Renado's Sanctuary", label: 'Ilia', at: { thing: 'Yelia', room: 0, layer: '2' } },
            },
            {
                id: 'enter-village',
                title: 'Go to the hidden village',
                text: 'Cross the Bridge of Eldin and look for the great Goron at the rockfall, who breaks it open for you. Bring plenty of arrows to the Hidden Village.',
                done: [been(ROOMS_OF.hiddenVillage, 0)],
                goal: { in: 'Hyrule Field', label: 'Hidden Village', at: { wayTo: 'Hidden Village' } },
            },
            {
                id: 'save-impaz',
                title: 'Clear the village of its archers',
                text: 'Clear out all twenty raiders. Impaz comes out when none is left.',
                done: [got(ITEM.iliasCharm), event(0x2280)],
                needs: ['bow'],
                goal: { in: 'Hidden Village', label: 'Impaz', at: { thing: 'impal', room: 0, layer: '0' } },
            },
            {
                /* Can be walked past: Impaz comes home once Link has the charm and has left the village, and asks only
                 * for that (0x2280) and the rod in hand before the book, in her talk on the disc too; never for this. */
                isOptional: true,
                id: 'ilia-remembers',
                title: 'Bring Ilia the charm',
                text: 'Show it to Ilia in the sanctuary, and everything comes back. The Horse Call is yours now: your horse comes to it on any open ground.',
                done: [got(ITEM.horseCall), event(0x2320)],
                goal: { in: "Renado's Sanctuary", label: 'Ilia', at: { thing: 'Yelia', room: 0, layer: '2' } },
            },
            {
                id: 'sky-book',
                title: 'Show Impaz the rod',
                text: 'Take the Dominion Rod into Impaz’s house in the Hidden Village and hold it out to her for the Ancient Sky Book. She has been waiting for the messenger Ilia spoke of.',
                done: [got(ITEM.skyBook), event(0x5f80)],
                needs: ['dominion-rod'],
                goal: { in: "Impaz's House", label: 'Impaz', at: { thing: 'impal', room: 0 } },
            },
        ],
    },
    {
        id: 'to-the-sky',
        title: 'A way into the sky',
        place: "Renado's Sanctuary, basement",
        steps: [
            {
                id: 'book-to-shad',
                title: 'Show Shad the book',
                text: 'Shad is under the sanctuary, by a statue nobody can move. The book wakes your rod again, and Shad marks six more statues on the game’s map: under each is a letter of the old writing.',
                done: [event(0x2580)],
                goal: { in: "Renado's Sanctuary, basement", label: 'Shad', at: { thing: 'Shad', room: 7, layer: '2' } },
            },
            statue('faron', 0x6080, 'Read the letter in Faron Woods', 'Near Coro’s house a boulder hides a way: bomb it. With the rod, move the owl statue it hid and step on the mark it stood on.', 'Faron Woods', 8, '2'),
            statue('gorge', 0x6020, 'Read the letter at Kakariko Gorge', 'An owl statue sits on a ledge above Kakariko Gorge. The mark is under it: move it with the Dominion Rod.', 'Hyrule Field', 3),
            statue('eldin', 0x6010, 'Read the letter at the Bridge of Eldin', 'Cross the Bridge of Eldin: the roadside owl statue there, near an archer, stands over the letter’s mark.', 'Hyrule Field', 0),
            statue('theatre', 0x6004, 'Read the letter in the round theatre', 'The mark is on the stage, too far to jump to. Move the owl statue with the Dominion Rod and use it as a stepping stone.', 'Outside Castle Town, west', 8),
            statue('lake', 0x6008, 'Read the letter above the lake', 'Use the vines to get onto the owl statue, then reach the mark’s alcove from its top.', 'Hyrule Field', 13),
            statue('desert', 0x6040, 'Read the letter in the desert', 'Among odd square rocks in the Gerudo Desert, walk the owl statue off its block and stop it halfway. Jump on it and over to the mark.', 'Gerudo Desert', 0),
            {
                id: 'uncover-cannon',
                title: 'Take the book back to Shad',
                text: 'With all six letters a note from Shad comes by post. Shad reads the words, and now the rod moves the basement’s statue. Behind it is an old cannon: once Shad has left, have it warped to Lake Hylia.',
                done: [event(0x3120)],
                needs: ['dominion-rod'],
                goal: { in: "Renado's Sanctuary, basement", label: 'Cannon', at: { thing: 'SCanCrs', room: 7 } },
            },
            {
                id: 'repair-cannon',
                title: 'Pay Fyer to repair the cannon',
                text: 'Talk to Fyer at the lake. Making the cannon work costs 300 rupees.',
                done: [event(0x3b08)],
                goal: { in: 'Lake Hylia', label: 'Cannon', at: { thing: 'SCannon', room: 0, layer: '3' } },
            },
            {
                id: 'launch',
                title: 'Shoot yourself into the sky',
                text: 'Aim the Clawshot into the cannon’s mouth and up you go. Pack the Iron Boots, the Spinner and plenty of arrows first.',
                done: [been(ROOMS_OF.city, 0)],
                needs: ['clawshot'],
                goal: { in: 'Lake Hylia', label: 'Cannon', at: { thing: 'SCannon', room: 0, layer: '3' } },
            },
        ],
    },
    {
        id: 'city-in-the-sky',
        title: CITY,
        place: CITY,
        steps: [
            {
                id: 'double-clawshots',
                title: 'Win a second Clawshot',
                text: 'Spin in the cogs to stretch the bridges, stand in the Iron Boots when the wind blows, run over tiles that fall, and glide with the bird-like folk over the gaps. At the bottom of one tower a winged lizard waits: pull it down by the shield with your Clawshot and strike, then open the lizard’s chest.',
                done: [got(ITEM.doubleClawshots)],
                needs: ['spinner', 'iron-boots'],
                goal: { in: "City in the Sky, miniboss's room", label: 'The lizard’s chest', at: { chest: [DUNGEON.city, 0] } },
            },
            {
                id: 'city-big-key',
                title: 'Get the Big Key under the great fan',
                text: 'With two Clawshots, hang from one hold and reach for the next. Work across the broken bridge to the other tower and up through the gardens, riding the flying plants; ropes there want a wolf’s feet. Pull the ceiling ring down with the Iron Boots to stop the fan, and drop to the Big Key chest.',
                done: [bigKeyGot(DUNGEON.city)],
                needs: ['double-clawshots', 'iron-boots'],
                goal: { in: CITY, label: 'Big Key chest', at: { chest: [DUNGEON.city, 13] } },
            },
            {
                id: 'city-door',
                title: 'Climb the last tower to the boss’s door',
                text: 'The Boss’s door is up a tower whose panels only turn once their crystals are struck: one low down, after the two winged lizards are beaten, and one near the top for the last panel.',
                done: [been(ROOMS_OF.city, BOSS_ROOM)],
                needs: ['double-clawshots'],
                goal: { in: CITY, label: 'Boss’s door', at: { bossDoor: true } },
            },
            {
                id: 'argorok',
                title: 'Defeat Argorok',
                text: 'Catch its tail with the Double Clawshots, and the Iron Boots’ weight breaks the armour. Once it’s bare, its back is the weak spot: swing round by the flying plants above to catch it from behind.',
                done: [bossFell(DUNGEON.city)],
                needs: ['double-clawshots', 'iron-boots'],
                revealWhen: been(ROOMS_OF.city, BOSS_ROOM),
                goal: { in: "City in the Sky, boss's room", label: 'Argorok', at: { thing: 'B_dr', room: 50 } },
            },
            {
                id: 'city-prize',
                title: 'Take what the mirror left',
                text: 'Pick up the Heart Container before you go, then step into the light on the floor: the last shard comes with you.',
                done: [relicGot('mirror', 3), event(0x2b08)],
                place: "City in the Sky, boss's room",
            },
        ],
    },
    {
        id: 'palace-of-twilight',
        title: PALACE,
        place: PALACE,
        steps: [
            {
                id: 'enter-palace',
                title: 'Step through the mirror',
                text: 'Warp to the Mirror Chamber above the desert. The mirror is whole and opens the way.',
                done: [been(ROOMS_OF.palace, 0)],
                place: 'Mirror Chamber',
            },
            {
                id: 'first-orb',
                title: 'Beat the phantom in the first wing',
                text: 'Two wings stand by the court; take the one you can walk to. Turn the floating heads’ shots back with your shield. Black fog makes a wolf of you. The phantom at the end jumps from spot to spot: strike it before it calls help.',
                done: [switchOn(DUNGEON.palace, FIRST_PHANTOM_BEATEN)],
                goal: { in: PALACE, label: 'First wing', at: { wayTo: "Palace of Twilight, first miniboss's room" } },
            },
            {
                id: 'second-orb',
                title: 'Carry the orb out, and cross to the second wing',
                text: 'If the hand steals the orb back, take it again with the Clawshot. The slot in the court opens the other wing.',
                done: [switchOn(DUNGEON.palace, SECOND_PHANTOM_BEATEN)],
                needs: ['double-clawshots'],
                goal: { in: PALACE, label: 'Second wing', at: { wayTo: "Palace of Twilight, second miniboss's room" } },
            },
            {
                id: 'light-sword',
                title: 'Bring the second orb to the court',
                text: 'Your sword can cut the black fog once it has drunk the light of both orbs in the court. Get the second one past the hand as you did the first.',
                done: [got(ITEM.lightSword)],
                needs: ['double-clawshots', 'master-sword'],
                place: PALACE,
            },
            {
                id: 'palace-big-key',
                title: 'Get the Big Key in the middle tower',
                text: 'Clear the fog at the great door with a spin attack. Spinning beside dark orbs lights them, and lit ones make platforms. Beat everything in the second room before you climb with the Clawshots to the Big Key chest.',
                done: [bigKeyGot(DUNGEON.palace)],
                needs: ['light-sword', 'double-clawshots'],
                goal: { in: PALACE, label: 'Big Key chest', at: { chest: [DUNGEON.palace, 23] } },
            },
            {
                id: 'palace-door',
                title: 'Ride the platforms up to the boss’s door',
                text: 'Light all four orbs with one spin and change from platform to platform; the last small key is in a chest high up in that room. A crowd of shadow beasts guards the hall to the boss’s door: with the light on your sword one cut each will do.',
                done: [been(ROOMS_OF.palace, THRONE_ROOM)],
                needs: ['light-sword', 'double-clawshots'],
                goal: { in: PALACE, label: 'Boss’s door', at: { bossDoor: true } },
            },
            {
                id: 'zant',
                title: 'Defeat Zant',
                text: 'The fight moves through places you know, and what won there wins again: the Gale Boomerang over the poison, the Iron Boots on the tilting iron, the Zora Armor, boots and a Clawshot under water, rolls into the poles, a Ball and Chain for the giant’s foot. At the last, dodge the spin and strike while the spinner is dizzy.',
                done: [event(0x4680), event(0x5410)],
                needs: ['light-sword', 'gale-boomerang', 'iron-boots', 'zora-armor', 'double-clawshots', 'ball-and-chain'],
                revealWhen: been(ROOMS_OF.palace, THRONE_ROOM),
                goal: { in: "Palace of Twilight, throne room", label: 'Zant', at: { thing: 'zanB', room: THRONE_ROOM, layer: '0' } },
            },
        ],
    },
    {
        id: 'hyrule-castle',
        title: CASTLE,
        place: CASTLE,
        steps: [
            {
                id: 'castle-barrier',
                title: 'Break the barrier round the castle',
                text: 'Stock up first. Then walk through Castle Town to the castle’s gate: your companion has the strength for the barrier now.',
                done: [event(0x4208), been(ROOMS_OF.castle, 11)],
                place: 'Castle Town',
            },
            {
                id: 'castle-hall',
                title: 'Open the doors to the great hall',
                text: 'Two keys are needed. In one side court an old enemy with a great axe holds a key. From the other side court a wolf can dig into the graveyard. The torch under cover there, once lit, holds the rain off for some twenty seconds: light the other two in that time, then use the Dominion Rod to reach the key. Barriers rise round you on the way until all in them are beaten.',
                done: [been(ROOMS_OF.castle, 1)],
                needs: ['dominion-rod', 'lantern'],
                place: CASTLE,
            },
            {
                id: 'castle-big-key',
                title: 'Climb to the Big Key',
                text: 'Swing over the hall from lamp to lamp with the Double Clawshots. Shoot the paintings down in the rooms above: one hides a switch, another the order for the torches. Out on the balcony old friends lend a hand; a small key is at one end and the Big Key chest at the other.',
                done: [bigKeyGot(DUNGEON.castle)],
                needs: ['double-clawshots', 'bow', 'lantern'],
                goal: { in: CASTLE, label: 'Big Key chest', at: { chest: [DUNGEON.castle, 0] } },
            },
            {
                id: 'castle-door',
                title: 'Go up to the boss’s door',
                text: 'In the room with the false floor, a wolf’s senses show ghosts that point at the safe tiles. The Double Clawshots and then the Spinner’s rails cross the stairs that have fallen in, with a knight in armour at the end. The boss’s door is at the top.',
                done: [been(ROOMS_OF.castle, BOSS_ROOM), been(ROOMS_OF.castle, 51)],
                needs: ['double-clawshots', 'spinner'],
                goal: { in: CASTLE, label: 'Boss’s door', at: { bossDoor: true } },
            },
            {
                /* no `done`: the game goes from here to its end and saves nothing of it */
                id: 'last-fights',
                title: 'Win the four last fights',
                text: 'First knock three balls of light back with the sword. Then shoot the beast’s brow as it bursts out of a portal, or as a wolf catch it head on, and strike the scar on its belly. On horseback keep close behind until the arrows of light hit, then strike. Last comes a duel, sword to sword: watch the feints, win the locks of the blades, and finish it when your enemy falls.',
                needs: ['master-sword', 'bow'],
                revealWhen: been(ROOMS_OF.castle, BOSS_ROOM),
                place: 'Hyrule Castle, throne room',
            },
        ],
    },
];
