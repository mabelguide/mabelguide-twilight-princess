import type { Condition, ReferenceEntry, ReferenceRow, ReferenceSection } from '@mabelguide/sdk';
import { HIDDEN_SKILLS, type SkillName } from '../collection.js';
import { BAG_SLOTS, bagId, BOTTLE_SLOTS, bottleId } from '../items.js';
import { been, eventSet } from '../save-flags.js';
import { BOSS_ROOM, MINIBOSS_ROOM, ROOMS_OF } from '../story/step.js';
import { FIRST_WOLF, RIDER_HAS_HER_FIELD } from './controls.js';

/*
 * How to beat each enemy and boss, in our own words. What each tip rests on, in the game's own hit code, is in
 * foe-evidence.fixtures.ts. A name shows once Link has been in a room that holds the thing (the rooms are the
 * disc's own placements), and a tip names no place and no turn of the story. The tip itself says what works with a sword
 * and a shield; what a tool, a skill or the wolf adds is a line of its own, there once Link has it.
 */

export interface Foe {
    readonly id: string;
    readonly title: string;
    readonly tip: string;
    /** Link has met it, or stood where it is */
    readonly met: Condition;
    /** what a thing he may not have yet adds */
    readonly more: readonly ReferenceRow[];
}
type Table = keyof typeof ROOMS_OF;
const inRooms = (where: Partial<Record<Table, readonly number[]>>): Condition => ({
    any: Object.entries(ROOMS_OF).flatMap(([name, table]) =>
        (Object.entries(where).find(([w]) => w === name)?.[1] ?? []).map(room => been(table, room)),
    ),
});
const bossOf = (table: Table): Condition => been(ROOMS_OF[table], BOSS_ROOM);
const minibossOf = (table: Table): Condition => been(ROOMS_OF[table], MINIBOSS_ROOM);

/* rooms outside the dungeons, by the table each stage keeps them in */
const FARON = 6;
const KAKARIKO = 9;
const DEATH_MOUNTAIN = 10;
const SNOWFIELD = 15;
const FIELDS = 21;
/** The mountain's land has its light back: its fields are walked by night from then on. */
const ELDIN_LIT = eventSet(0x0708);
/** The first spirit has given the vessel, and told of what holds the light. */
const FIRST_VESSEL = eventSet(0x1380);
const JOVANIS_HOUSE = been(17, 5);
/* the last fights after the throne room are in a stage with a table of its own */
const LAST_FIELD = been(36, 0);

const tool = (label: string, revealWhen: Condition, detail: string): ReferenceRow => ({ label, detail, revealWhen });
const anyOf = (slots: readonly number[], idOf: (n: number) => string): Condition => ({ any: slots.map((_, i) => ({ has: idOf(i + 1) })) });
const BOMBS = anyOf(BAG_SLOTS, bagId);
const WATER_BOMBS: Condition = { any: BAG_SLOTS.map((_, i) => ({ has: `${bagId(i + 1)}-water-bombs` })) };
const BOTTLE = anyOf(BOTTLE_SLOTS, bottleId);
type Adds = (detail: string) => ReferenceRow;
const slingshot: Adds = detail => tool('Slingshot', { has: 'slingshot' }, detail);
const bow: Adds = detail => tool('Hero’s Bow', { has: 'bow' }, detail);
const bombs: Adds = detail => tool('Bombs', BOMBS, detail);
const gale: Adds = detail => tool('Gale Boomerang', { has: 'gale-boomerang' }, detail);
const claw: Adds = detail => tool('Clawshot', { has: 'clawshot' }, detail);
const boots: Adds = detail => tool('Iron Boots', { has: 'iron-boots' }, detail);
const ball: Adds = detail => tool('Ball and Chain', { has: 'ball-and-chain' }, detail);
const asWolf: Adds = detail => tool('As a wolf', FIRST_WOLF, detail);
const skill = (name: SkillName, detail: string): ReferenceRow => tool(name, eventSet(HIDDEN_SKILLS[name]), detail);

const foe = (id: string, title: string, met: Condition, tip: string, ...more: ReferenceRow[]): Foe => ({ id, title, met, tip, more });

const ENEMIES: readonly Foe[] = [
    foe('bokoblin', 'Bokoblin', { any: [been(FARON, 5), inRooms({ forest: [4, 9, 10, 12, 22] })] }, 'Slow to strike. Swing first and keep swinging.', bow('Drops it from a distance.'), bombs('They work from a distance too.')),
    foe('keese', 'Keese', { any: [been(FARON, 5), inRooms({ sewers: [1], forest: [4, 22] })] }, 'Raise your shield and strike when it drops.', slingshot('Brings it down from a distance.'), asWolf('Snap it out of the air.')),
    foe('deku-baba', 'Deku Baba', { any: [been(FARON, 5), inRooms({ forest: [0, 1, 22] })] }, 'Tempt it to lunge from a step too far away, then cut.', gale('Stuns it, and then a cut ends it.')),
    foe('rat', 'Rat', inRooms({ sewers: [1], arbiters: [15] }), 'One comes with many more. A spin clears them.', asWolf('A bark startles the ones near you.')),
    foe('bulblin', 'Bulblin', { any: [been(FIELDS, 0), been(FIELDS, 6), inRooms({ mines: [3, 6, 7, 12] })] }, 'The club carriers fall to a few cuts. Come at the archers round a corner.', bow('Reaches an archer from out of its sight.')),
    foe('shadow-beast', 'Shadow Beast', inRooms({ sewers: [0] }), 'The last one standing cries the others back up. Leave two, and bring both down together.', tool('Midna’s field', RIDER_HAS_HER_FIELD, 'Let the dark ring touch both, then let go.')),
    foe('shadow-insect', 'Shadow Insect', FIRST_VESSEL, 'You see it only with your senses. Bite, and as it lies there bite again.'),
    foe('tile-worm', 'Tile Worm', inRooms({ forest: [5, 11], city: [7, 10] }), 'Keep off the tile it hides under: it throws you into the air.', gale('Lifts it out from under its tile. Then cut it.')),
    foe('walltula', 'Walltula', inRooms({ forest: [1, 3, 11, 12, 22], city: [12, 13] }), 'Get it off the wall before you climb. One hit from anything that reaches does it.', slingshot('Reaches it from the ground.'), bow('Reaches it from further off.')),
    foe('skulltula', 'Skulltula', inRooms({ forest: [0, 1, 5, 11, 19] }), 'It lifts its legs to guard and rears to strike. Hit it as it comes down, or finish it with a jump attack.'),
    foe('bombling', 'Bombling', inRooms({ forest: [0, 1, 3, 7, 10, 19] }), 'A hit lights it. Then lift it and throw it, or get well away before it blows up.', gale('Brings it to you, lit: a blast of your own.'), claw('Brings it to you, lit, as well.')),
    foe('baba-serpent', 'Baba Serpent', inRooms({ forest: [3, 10, 11], city: [0, 3, 10, 11, 12] }), 'Cut the stem, and the head comes after you by itself. A second hit ends it.', bombs('It swallows one, and that ends it.')),
    foe('big-baba', 'Big Baba', inRooms({ forest: [7], city: [11] }), 'Cut the head down like any Baba. The root goes on spitting until it swallows something that blows up.', bombs('Drop one in the mouth of the root.')),
    foe('deku-like', 'Deku Like', inRooms({ forest: [3, 10, 19] }), 'Blades bounce off. Feed it something that blows up.', bombs('Drop one in from above.')),
    foe('torch-slug', 'Torch Slug', inRooms({ mines: [1, 4, 5, 11, 13] }), 'It burns to the touch. Cut it from as far off as your blade reaches.', bow('Safer still.')),
    foe('dodongo', 'Dodongo', inRooms({ mines: [4, 13] }), 'It breathes fire, and only the tail is soft. Get round it and cut there.', bow('Three arrows in the tail do it too.')),
    foe('beamos', 'Beamos', { any: [inRooms({ mines: [6, 7, 11] }), inRooms({ time: [2, 4, 7, 8] })] }, 'Its beam comes from the eye. Stay out of its sight, or go by while it looks away.', bow('One arrow in the eye, and the beam stops for good.'), bombs('A blast close to it does the same.')),
    foe('toadpoli', 'Toadpoli', inRooms({ mines: [1, 6] }), 'It ducks under and spits. Knock that back with your shield.', claw('Pulls it up where you can cut it.')),
    foe('tektite', 'Tektite', { any: [been(FIELDS, 9), been(FIELDS, 10), inRooms({ mines: [6, 9], lakebed: [1, 2, 3, 7, 8] })] }, 'Anything hurts it. Strike as it lands.', bow('Stops it in the air.')),
    foe('guay', 'Guay', { any: [been(KAKARIKO, 0), been(FIELDS, 13)] }, 'It swoops at you: raise your shield, or cut as it comes in.', bow('Drops it on its way in.')),
    foe('kargarok', 'Kargarok', { any: [been(FIELDS, 3), been(FIELDS, 6), inRooms({ city: [3, 13, 14] })] }, 'Wait for the dive and strike.', bow('An arrow brings it down.')),
    foe('stalhound', 'Stalhound', { all: [ELDIN_LIT, { any: [been(FIELDS, 6), been(FIELDS, 10), been(FIELDS, 13)] }] }, 'They dig themselves up by night, a pack at a time. A spin keeps them off you.'),
    foe('lizalfos', 'Lizalfos', inRooms({ lakebed: [2, 8, 12], time: [1, 2, 4, 7] }), 'It learns to guard against a cut it has felt. Change your cuts, and mind the tail.', skill('Shield Attack', 'Opens its guard.'), skill('Helm Splitter', 'Goes past its guard.')),
    foe('helmasaur', 'Helmasaur', inRooms({ lakebed: [1, 2, 7, 9, 13], city: [1, 2, 4, 7, 12] }), 'Nothing gets through the shell. Cut it from behind.', claw('Tears the shell off.')),
    foe('chu', 'Chu', { any: [been(DEATH_MOUNTAIN, 0), inRooms({ lakebed: [0, 7, 9, 11] })] }, 'Two that touch run together, colour and all. Cut it, and it leaves its jelly.', tool('A bottle', BOTTLE, 'Scoops up what is left.')),
    foe('chu-worm', 'Chu Worm', inRooms({ lakebed: [6, 10, 11, 13] }), 'No blade gets through the jelly round it. Only a blast bursts that.', bombs('Set one close to it.'), claw('Pulls the worm out of the jelly.')),
    foe('shell-blade', 'Shell Blade', inRooms({ lakebed: [0, 2, 5, 9, 11] }), 'It is soft only inside. Cut when it opens to lunge.', tool('Water Bombs', WATER_BOMBS, 'Set one beside it.')),
    foe('bari', 'Bari', inRooms({ lakebed: [0, 2, 5, 9, 11] }), 'Touch it and it shocks you. Keep away from it.', claw('Fire it from a distance.')),
    foe('skullfish', 'Skullfish', inRooms({ lakebed: [3, 6, 13] }), 'They hunt in shoals. One hit from anything you can use under water ends each.'),
    foe('leever', 'Leever', { any: [been(FIELDS, 0), inRooms({ desert: [3] })] }, 'They come up in a ring round you. One cut ends each: spin as they close in.'),
    foe('poe', 'Poe', { any: [{ counter: 'poeSouls', gte: 1 }, JOVANIS_HOUSE] }, 'Only the light it carries shows in the dark. Be a wolf, with your senses on. Bite until it falls, then tear the soul out.'),
    foe('stalkin', 'Stalkin', inRooms({ arbiters: [0, 1, 5] }), 'Small, and never alone. A spin hits every one round you.', tool('Master Sword', { has: 'master-sword' }, 'One spin breaks every one it meets.')),
    foe('bubble', 'Bubble', inRooms({ arbiters: [2, 3, 4, 6, 9, 15, 16] }), 'The flame goes out when you hit it. Knock it down, then hit it again before it lights.'),
    foe('stalfos', 'Stalfos', inRooms({ arbiters: [7, 11, 13] }), 'Cut down, it puts itself together again. A blast on the heap of bones ends it.', bombs('Set one on the heap.')),
    foe('redead-knight', 'ReDead Knight', inRooms({ arbiters: [4, 5, 10, 15] }), 'Its cry freezes you, and then the great sword falls. A strong blow, such as a jump attack, ends it at once.'),
    foe('ghoul-rat', 'Ghoul Rat', inRooms({ arbiters: [10, 14] }), 'Unseen, they hang on you until you can hardly walk. Turn into a wolf and spin them off.'),
    foe('moldorm', 'Moldorm', inRooms({ arbiters: [0, 4, 6] }), 'It leaps from the sand and is gone. Watch the trail, and raise your shield as it leaps: then it lies there to be cut.', claw('Pulls it out of the sand.')),
    foe('poison-mite', 'Poison Mite', inRooms({ arbiters: [0, 10, 11] }), 'They swarm over your legs. A spin clears those round you.', tool('Lantern', { has: 'lantern' }, 'They keep off its light: hold it up.')),
    foe('white-wolfos', 'White Wolfos', { any: [been(SNOWFIELD, 0), inRooms({ snowpeak: [4] })] }, 'They rise from the snow in a pack. Keep your back clear, and spin as they leap.'),
    foe('ice-keese', 'Ice Keese', { any: [been(SNOWFIELD, 0), inRooms({ snowpeak: [0, 6, 7, 8] })] }, 'Its touch freezes you. Strike before it is on you.', slingshot('Brings it down before it is near.'), bow('So does an arrow.')),
    foe('freezard', 'Freezard', inRooms({ snowpeak: [4, 7] }), 'Swords do nothing. A cannon breaks it, and then mind the pieces: they slide about and bite.', ball('Breaks it too.')),
    foe('mini-freezard', 'Mini Freezard', inRooms({ snowpeak: [4, 6, 8, 9, 13] }), 'Most things only send it sliding.', ball('Breaks it.')),
    foe('chilfos', 'Chilfos', inRooms({ snowpeak: [0, 4, 8] }), 'It throws its spear and makes another. Cut it while its hands are empty.', ball('Shatters it at a blow.')),
    foe('young-gohma', 'Young Gohma', inRooms({ time: [1, 2, 3, 5, 7, 8] }), 'Hatched ones swarm: spin. The big ones guard with their legs, so strike between their guards.', gale('Knocks one back.')),
    foe('armos', 'Armos', inRooms({ time: [1, 3, 6, 7] }), 'It wakes as you come near. Strike the jewel on its back, then get clear: it blows up.'),
    foe('dynalfos', 'Dynalfos', inRooms({ time: [4], city: [8, 11, 13] }), 'Armour, and a quick guard whenever you swing. Let it strike first, then answer.', skill('Shield Attack', 'Knocks it open.'), skill('Helm Splitter', 'Comes down on its head, past the guard.')),
    foe('peahat', 'Peahat', inRooms({ city: [12, 50] }), 'It does you no harm.', claw('Hang from it, and it carries you.')),
];

const BOSSES: readonly Foe[] = [
    foe('ook', 'Ook', minibossOf('forest'), 'Roll into the pole it stands on when it stops to throw. Strike while it lies there.'),
    foe('diababa', 'Diababa', bossOf('forest'), 'Only a blast close by brings the heads down. When the great head falls, cut its eye.', gale('Mark something that blows up, then a head: it brings the one to the other.')),
    foe('king-bulblin', 'King Bulblin', eventSet(0x0780), 'On a bridge, swerve late and cut as you pass. On foot, strike while he swings: he can’t guard then.', bow('If his shields turn your sword, shoot him as you ride.')),
    foe('dangoro', 'Dangoro', minibossOf('mines'), 'Hit the belly until he curls up and rolls. He has to be stopped dead, and then heaved off the side.', boots('Stand in them, and he can’t push you back.')),
    foe('fyrus', 'Fyrus', bossOf('mines'), 'The eye is the weak spot. While it staggers its chains can trip it, and when it falls, cut the eye.', bow('An arrow in the eye makes it stagger.'), boots('Put them on to pull the chains.')),
    foe('deku-toad', 'Deku Toad', minibossOf('lakebed'), 'Cut the small ones down as they hatch. When it leaps, move off its shadow, then strike the tongue that lolls out.'),
    foe('morpheel', 'Morpheel', bossOf('lakebed'), 'The eye is all that can be hurt. Once it is out, cut it.', claw('Fire at the eye to pull it out. When all of it swims free, hold on to the eye on its back, and stab.'), boots('Take them off once it swims free, or you can’t follow.')),
    foe('death-sword', 'Death Sword', minibossOf('arbiters'), 'Cut the ropes. Unseen, it is hunted with a wolf’s senses; bitten, it shows itself. Then the sword hurts it.', bow('Drops it out of the air.')),
    foe('stallord', 'Stallord', bossOf('arbiters'), 'The bones of its back hold it up. After that the head goes round on the rails.', tool('Spinner', { has: 'spinner' }, 'Ride it into the bones of the back. Later, chase the head on the rails and ram it.')),
    foe('darkhammer', 'Darkhammer', minibossOf('snowpeak'), 'Armour in front, so go for the tail. Run in while it drags the ball back, or roll by as it swings.'),
    foe('blizzeta', 'Blizzeta', bossOf('snowpeak'), 'It sends ice sliding at you. Later the floor shows where the ice above will drop: get out from under.', ball('Meet the sliding ice with it until it is all gone. Later, swing once the ice has dropped.')),
    foe('darknut', 'Darknut', minibossOf('time'), 'Go round and strike until the plates fall off. Bare, it is quicker and throws its sword: guard, then answer.'),
    foe('armogohma', 'Armogohma', bossOf('time'), 'The eye is the weak spot, and only while it is open.', bow('An arrow in the open eye, and it drops. At the end, shoot what runs.'), tool('Dominion Rod', { has: 'dominion-rod' }, 'While it lies there, bring a statue’s fist down on it.')),
    foe('aeralfos', 'Aeralfos', minibossOf('city'), 'It flies at you behind its shield, out of a sword’s reach.', claw('Fire at the shield as it comes: that drags it down to your sword.')),
    foe('argorok', 'Argorok', bossOf('city'), 'Its armour has to come off, and the tail is the way. After that, get behind it.', tool('Clawshot and Iron Boots', { all: [{ has: 'clawshot' }, { has: 'iron-boots' }] }, 'Hang from the tail with the boots on.'), tool('Double Clawshots', { has: 'double-clawshots' }, 'Once the armour is off, swing from plant to plant until you are behind it.')),
    foe('phantom-zant', 'Phantom Zant', been(ROOMS_OF.palace, MINIBOSS_ROOM), 'It drifts about and calls up others. Leave those, and hit it where it comes out.', bow('Reaches it too.')),
    foe('zants-hand', 'Zant’s Hand', been(ROOMS_OF.palace, MINIBOSS_ROOM), 'It wants its light back. Hit it until it lets go, then carry the light on: it wakes again and comes after you.'),
    foe('zant', 'Zant', been(ROOMS_OF.palace, 10), 'He borrows fights you have won, and each is won the same way again. At the last he spins until dizzy: that is when to strike.'),
    foe('possessed-zelda', 'Puppet Zelda', been(ROOMS_OF.castle, BOSS_ROOM), 'Knock the ball of light back with your sword, as often as it takes. Step off the floor where it glows.'),
    foe('beast', 'Beast Ganon', been(ROOMS_OF.castle, BOSS_ROOM), 'As a wolf, meet the charge head on and hold him with Midna’s hand; then bite the wound on his belly.'),
    foe('ganondorf', 'Ganondorf', LAST_FIELD, 'Only the sword counts. When the blades lock, hammer A. Once he is down for long enough, end it.'),
];

/* left out until met, so an early game isn't a column of forty blank cards; and held back too, for a state that can't
 * say, where an entry left out by `when` alone would be drawn */
const entry = ({ id, title, tip, met, more }: Foe): ReferenceEntry => ({
    id: `foe-${id}`,
    title,
    summary: tip,
    ...(more.length > 0 ? { rows: [...more] } : {}),
    when: met,
    revealWhen: met,
});

export const ENEMY_GUIDE: ReferenceSection = {
    id: 'enemies',
    title: 'Enemies',
    badge: '',
    intro: 'How to beat what you’ve met. More come as you go where they live.',
    entries: ENEMIES.map(entry),
};
export const BOSS_GUIDE: ReferenceSection = {
    id: 'bosses',
    title: 'Bosses',
    badge: '',
    intro: 'How each great fight is won, once you have walked in on it.',
    entries: BOSSES.map(entry),
};
