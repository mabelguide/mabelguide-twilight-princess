import type { Condition, ReferenceEntry, ReferenceSection } from '@gameslate/sdk';
import { been, eventSet } from '../save-flags.js';
import { BOSS_ROOM, MINIBOSS_ROOM, ROOMS_OF } from '../story/step.js';

/*
 * How to beat each enemy and boss, in our own words. What each tip rests on, in the game's own hit code, is in
 * foe-evidence.fixtures.ts. A name shows once Link has been in a room that holds the thing (the rooms are the
 * disc's own placements), and a tip names no place and no turn of the story.
 */

export interface Foe {
    readonly id: string;
    readonly title: string;
    readonly tip: string;
    /** Link has met it, or stood where it is */
    readonly met: Condition;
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

const foe = (id: string, title: string, met: Condition, tip: string): Foe => ({ id, title, met, tip });

const ENEMIES: readonly Foe[] = [
    foe('bokoblin', 'Bokoblin', { any: [been(FARON, 5), inRooms({ forest: [4, 9, 10, 12, 22] })] }, 'Slow to strike. Swing first and keep swinging; arrows and bombs work from a distance.'),
    foe('keese', 'Keese', { any: [been(FARON, 5), inRooms({ sewers: [1], forest: [4, 22] })] }, 'Shoot it with the Slingshot, or raise your shield and strike when it drops. A wolf can snap it out of the air.'),
    foe('deku-baba', 'Deku Baba', { any: [been(FARON, 5), inRooms({ forest: [0, 1, 22] })] }, 'Tempt it to lunge from a step too far away, then cut. A shot or the Gale Boomerang stuns it first.'),
    foe('rat', 'Rat', inRooms({ sewers: [1], arbiters: [15] }), 'One comes with many more. A spin clears them; as a wolf, a bark startles the ones near you.'),
    foe('bulblin', 'Bulblin', { any: [been(FIELDS, 0), been(FIELDS, 6), inRooms({ mines: [3, 6, 7, 12] })] }, 'The club carriers fall to a few cuts. Shoot the archers from out of their sight, or come at them round a corner.'),
    foe('shadow-beast', 'Shadow Beast', inRooms({ sewers: [0] }), 'The last one standing cries the others back up. Leave two, then take both at once with Midna’s field.'),
    foe('shadow-insect', 'Shadow Insect', FIRST_VESSEL, 'You see it only with your senses. Bite, and as it lies there bite again.'),
    foe('tile-worm', 'Tile Worm', inRooms({ forest: [5, 11], city: [7, 10] }), 'It throws you off the tile it hides under. The Gale Boomerang or a claw drags it out; then cut it.'),
    foe('walltula', 'Walltula', inRooms({ forest: [1, 3, 11, 12, 22], city: [12, 13] }), 'Knock it off the wall before you climb: a shot, an arrow or a claw does it.'),
    foe('skulltula', 'Skulltula', inRooms({ forest: [0, 1, 5, 11, 19] }), 'It lifts its legs to guard and rears to strike. Hit it as it comes down, or finish it with a jump attack.'),
    foe('bombling', 'Bombling', inRooms({ forest: [0, 1, 3, 7, 10, 19] }), 'It blows up when hit. Bring it over with the Gale Boomerang or a claw and it is a bomb of your own.'),
    foe('baba-serpent', 'Baba Serpent', inRooms({ forest: [3, 10, 11], city: [0, 3, 10, 11, 12] }), 'Cut the stem, and the head comes after you by itself. A second hit, or a bomb it swallows, ends it.'),
    foe('big-baba', 'Big Baba', inRooms({ forest: [7], city: [11] }), 'Cut the head down like any Baba. The root goes on spitting: drop a bomb in its mouth.'),
    foe('deku-like', 'Deku Like', inRooms({ forest: [3, 10, 19] }), 'Blades and arrows bounce off. Feed it a bomb.'),
    foe('torch-slug', 'Torch Slug', inRooms({ mines: [1, 4, 5, 11, 13] }), 'It burns to the touch. Shoot it, or cut it from as far off as your blade reaches.'),
    foe('dodongo', 'Dodongo', inRooms({ mines: [4, 13] }), 'It breathes fire, and only the tail is soft. Get round it and cut there; three arrows do it too.'),
    foe('beamos', 'Beamos', { any: [inRooms({ mines: [6, 7, 11] }), inRooms({ time: [2, 4, 7, 8] })] }, 'One arrow in the eye, and the beam stops for good.'),
    foe('toadpoli', 'Toadpoli', inRooms({ mines: [1, 6] }), 'It ducks under and spits. Knock the shot back with your shield, or pull it out with a claw.'),
    foe('tektite', 'Tektite', { any: [been(FIELDS, 9), been(FIELDS, 10), inRooms({ mines: [6, 9], lakebed: [1, 2, 3, 7, 8] })] }, 'Anything hurts it. Strike as it lands, or stop it in the air with an arrow.'),
    foe('guay', 'Guay', { any: [been(KAKARIKO, 0), been(FIELDS, 13)] }, 'It swoops at you: raise your shield, or shoot it on its way in.'),
    foe('kargarok', 'Kargarok', { any: [been(FIELDS, 3), been(FIELDS, 6), inRooms({ city: [3, 13, 14] })] }, 'An arrow brings it down. Without one, wait for the dive and strike.'),
    foe('stalhound', 'Stalhound', { all: [ELDIN_LIT, { any: [been(FIELDS, 6), been(FIELDS, 10), been(FIELDS, 13)] }] }, 'They dig themselves up by night, a pack at a time. A spin keeps them off you.'),
    foe('lizalfos', 'Lizalfos', inRooms({ lakebed: [2, 8, 12], time: [1, 2, 4, 7] }), 'It guards well and swings its tail. A shield attack opens it, and a cut over the head goes past its guard.'),
    foe('helmasaur', 'Helmasaur', inRooms({ lakebed: [1, 2, 7, 9, 13], city: [1, 2, 4, 7, 12] }), 'Nothing gets through the shell. Tear it off with a claw, or cut it from behind.'),
    foe('chu', 'Chu', { any: [been(DEATH_MOUNTAIN, 0), inRooms({ lakebed: [0, 7, 9, 11] })] }, 'Two that touch run together, colour and all. Cut it, then scoop up what is left with a bottle.'),
    foe('chu-worm', 'Chu Worm', inRooms({ lakebed: [6, 10, 11, 13] }), 'The jelly round it keeps blades out. Burst it with a bomb, or pull the worm out with a claw.'),
    foe('shell-blade', 'Shell Blade', inRooms({ lakebed: [0, 2, 5, 9, 11] }), 'It is soft only inside. Cut when it opens to lunge, or set a Water Bomb beside it.'),
    foe('bari', 'Bari', inRooms({ lakebed: [0, 2, 5, 9, 11] }), 'Touch it and it shocks you. Keep away, and fire a claw at it.'),
    foe('skullfish', 'Skullfish', inRooms({ lakebed: [3, 6, 13] }), 'They hunt in shoals. One hit from anything you can use under water ends each.'),
    foe('leever', 'Leever', { any: [been(FIELDS, 0), inRooms({ desert: [3] })] }, 'They come up in a ring round you. One cut ends each: spin as they close in.'),
    foe('poe', 'Poe', { any: [{ counter: 'poeSouls', gte: 1 }, JOVANIS_HOUSE] }, 'Only a lantern shows in the dark. Be a wolf, with your senses on. Bite until it falls, then tear the soul out.'),
    foe('stalkin', 'Stalkin', inRooms({ arbiters: [0, 1, 5] }), 'Small, and never alone. A spin with the Master Sword breaks every one it meets.'),
    foe('bubble', 'Bubble', inRooms({ arbiters: [2, 3, 4, 6, 9, 15, 16] }), 'The flame goes out when you hit it. Knock it down, then hit it again before it lights.'),
    foe('stalfos', 'Stalfos', inRooms({ arbiters: [7, 11, 13] }), 'Cut down, it puts itself together again. Set a bomb on the heap of bones.'),
    foe('redead-knight', 'ReDead Knight', inRooms({ arbiters: [4, 5, 10, 15] }), 'Its cry freezes you, and then the great sword falls. A strong blow, such as a jump attack, ends it at once.'),
    foe('ghoul-rat', 'Ghoul Rat', inRooms({ arbiters: [10, 14] }), 'Unseen, they hang on you until you can hardly walk. Turn into a wolf and spin them off.'),
    foe('moldorm', 'Moldorm', inRooms({ arbiters: [0, 4, 6] }), 'It leaps from the sand and is gone. Watch the trail, and pull it out with a claw.'),
    foe('poison-mite', 'Poison Mite', inRooms({ arbiters: [0, 10, 11] }), 'They swarm over your legs. Light keeps them off: hold up the Lantern.'),
    foe('white-wolfos', 'White Wolfos', { any: [been(SNOWFIELD, 0), inRooms({ snowpeak: [4] })] }, 'They rise from the snow in a pack. Keep your back clear, and spin as they leap.'),
    foe('ice-keese', 'Ice Keese', { any: [been(SNOWFIELD, 0), inRooms({ snowpeak: [0, 6, 7, 8] })] }, 'Its touch freezes you. Shoot it before it is near.'),
    foe('freezard', 'Freezard', inRooms({ snowpeak: [4, 7] }), 'Swords do nothing. Only the Ball and Chain breaks it, and then mind the pieces: they slide about and bite.'),
    foe('mini-freezard', 'Mini Freezard', inRooms({ snowpeak: [4, 6, 8, 9, 13] }), 'Most things only send it sliding. The Ball and Chain breaks it.'),
    foe('chilfos', 'Chilfos', inRooms({ snowpeak: [0, 4, 8] }), 'It throws its spear and makes another. The Ball and Chain shatters it at a blow; a sword’s strongest cuts do too.'),
    foe('young-gohma', 'Young Gohma', inRooms({ time: [1, 2, 3, 5, 7, 8] }), 'Hatched ones swarm: spin. The big ones guard with their legs, so stun them and strike.'),
    foe('armos', 'Armos', inRooms({ time: [1, 3, 6, 7] }), 'It wakes as you come near. Strike the jewel on its back, then get clear: it blows up.'),
    foe('dynalfos', 'Dynalfos', inRooms({ time: [4], city: [8, 11, 13] }), 'Armour, and a quick guard. Knock it open with a shield attack, or come down on its head.'),
    foe('peahat', 'Peahat', inRooms({ city: [12, 50] }), 'It does you no harm. Hang from it by a claw, and it carries you.'),
];

const BOSSES: readonly Foe[] = [
    foe('ook', 'Ook', minibossOf('forest'), 'Roll into the pole it stands on when it stops to throw. Strike while it lies there.'),
    foe('diababa', 'Diababa', bossOf('forest'), 'Mark a bomb, then a head, with the Gale Boomerang: it brings the one to the other. When the great head falls, cut its eye.'),
    foe('king-bulblin', 'King Bulblin', eventSet(0x0780), 'On a bridge, swerve late and cut as you pass. If his shields turn your sword, shoot him as you ride. On foot, strike while he swings: he can’t guard then.'),
    foe('dangoro', 'Dangoro', minibossOf('mines'), 'Hit the belly until he curls up and rolls. Stand in the Iron Boots to stop him dead, then heave him off the side.'),
    foe('fyrus', 'Fyrus', bossOf('mines'), 'Shoot the eye. While it staggers, put the Iron Boots on and pull its chains; when it falls, cut the eye.'),
    foe('deku-toad', 'Deku Toad', minibossOf('lakebed'), 'Cut the small ones down as they hatch. When it leaps, move off its shadow, then strike the tongue that lolls out.'),
    foe('morpheel', 'Morpheel', bossOf('lakebed'), 'Fire the Clawshot at the eye to pull it out, then cut. When all of it swims free, take the boots off, claw on to the eye on its back, and stab.'),
    foe('death-sword', 'Death Sword', minibossOf('arbiters'), 'Cut the ropes. Unseen, it is hunted with a wolf’s senses; bitten, it shows itself. Shoot it out of the air and use the sword.'),
    foe('stallord', 'Stallord', bossOf('arbiters'), 'Ride the Spinner into the bones of its back. After that, chase the head round on the rails and ram it.'),
    foe('darkhammer', 'Darkhammer', minibossOf('snowpeak'), 'Armour in front, so go for the tail. Run in while it drags the ball back, or roll by as it swings.'),
    foe('blizzeta', 'Blizzeta', bossOf('snowpeak'), 'Meet the sliding ice with your Ball and Chain until it is all gone. Later the floor shows where the ice above will drop: get out from under, then swing.'),
    foe('darknut', 'Darknut', minibossOf('time'), 'Go round and strike until the plates fall off. Bare, it is quicker and throws its sword: guard, then answer.'),
    foe('armogohma', 'Armogohma', bossOf('time'), 'Put an arrow in the eye while it is open, and it drops. Then bring a statue’s fist down on it. At the end, shoot what runs.'),
    foe('aeralfos', 'Aeralfos', minibossOf('city'), 'Fire a claw at the shield as it comes for you. That drags it down to where a sword can reach.'),
    foe('argorok', 'Argorok', bossOf('city'), 'Hang from its tail by a claw with the Iron Boots on. Once its armour is off, swing from plant to plant until you are behind it.'),
    foe('phantom-zant', 'Phantom Zant', been(ROOMS_OF.palace, MINIBOSS_ROOM), 'It drifts about and calls up others. Leave those, and hit it where it comes out: arrows reach it too.'),
    foe('zants-hand', 'Zant’s Hand', been(ROOMS_OF.palace, MINIBOSS_ROOM), 'It wants its light back. Hit it until it lets go, then carry the light on: it wakes again and comes after you.'),
    foe('zant', 'Zant', been(ROOMS_OF.palace, 10), 'He borrows fights you have won, and each is won the same way again. At the last he spins until dizzy: that is when to strike.'),
    foe('possessed-zelda', 'Puppet Zelda', been(ROOMS_OF.castle, BOSS_ROOM), 'Knock the ball of light back with your sword, as often as it takes. Step off the floor where it glows.'),
    foe('beast', 'Beast Ganon', been(ROOMS_OF.castle, BOSS_ROOM), 'As a wolf, meet the charge head on and hold him with Midna’s hand; then bite the wound on his belly.'),
    foe('ganondorf', 'Ganondorf', LAST_FIELD, 'Only the sword counts. When the blades lock, hammer A. Once he is down for long enough, end it.'),
];

/* left out until met, so an early game isn't a column of forty blank cards; and held back too, for a state that can't
 * say, where an entry left out by `when` alone would be drawn */
const entry = ({ id, title, tip, met }: Foe): ReferenceEntry => ({ id: `foe-${id}`, title, summary: tip, when: met, revealWhen: met });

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
