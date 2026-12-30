/*! Derived from zeldaret/tp (CC0-1.0): which button does what (d_a_alink.cpp and its .inc files, d_menu_window.cpp, d_menu_ring.cpp, d_meter_map.cpp, d_camera.cpp) */
import type { Condition, ReferenceRow, ReferenceSection } from '@mabelguide/sdk';
import { HIDDEN_SKILLS, type SkillName } from '../collection.js';
import { EVENTS } from '../items.js';
import { been, eventSet } from '../save-flags.js';
import { ROOMS_OF } from '../story/step.js';

/*
 * What the buttons do, on the GameCube's pad: the PC port takes a pad's buttons for the same ones. Each
 * row's proof is the game's own function for it (guide.test.ts's DONE_BY).
 */

/** Link has woken as a wolf, and met who rides on his back. */
export const FIRST_WOLF: Condition = been(ROOMS_OF.sewers, 0);
/** He turns into one when he likes, and is taken from place to place. */
export const TURNS_AT_WILL: Condition = eventSet(EVENTS.shadowCrystal);
/** She fights beside the wolf from here on. */
export const RIDER_HAS_HER_FIELD: Condition = eventSet(0x0501);

const buttons: ReferenceRow[] = [
    { label: 'Move', detail: 'Tilt it a little to walk, all the way to run.', buttons: ['stick'] },
    { label: 'What the A sign says', detail: 'Talk, open, lift, climb, read: the sign on the screen changes with what is near.', buttons: ['A'], short: 'The action shown on screen' },
    { label: 'Sword', detail: 'Draws it, then swings it. Tilt the stick, or lock on, for another cut.', buttons: ['B'] },
    { label: 'The items you set', detail: 'One on each. Press for most, hold to aim or to swing round.', buttons: ['X', 'Y'], short: 'Your two items' },
    { label: 'Lock on', detail: 'Keeps you facing one thing, with your shield up. The Options screen changes it from a hold to a press.', buttons: ['L'], when: ['held'] },
    { label: 'Push and pull', detail: 'At a block that moves: hold it, and use the stick.', buttons: ['R'], when: ['held', 'at the right spot'] },
    { label: 'Look round', detail: 'Turns the view. Up looks through Link’s own eyes, down goes back.', buttons: ['cstick'] },
    { label: 'Call Midna', detail: 'She has a word of advice, and later more to offer.', buttons: ['Z'], revealWhen: FIRST_WOLF },
    { label: 'Collection', detail: 'What you wear and have gathered, the save and the options.', buttons: ['start'] },
];
const screens: ReferenceRow[] = [
    { label: 'Open the items', detail: 'Up or down does it.', buttons: ['dpad'], withDirection: 'up' },
    { label: 'Open the map', detail: 'The first press brings the small map back if it was put away.', buttons: ['dpad'], withDirection: 'right' },
    { label: 'Put the small map away', detail: 'Press again without it, and the full map opens.', buttons: ['dpad'], withDirection: 'left' },
    { label: 'Set an item', detail: 'On the button you press, while the ring of items is open.', buttons: ['X', 'Y'], when: ['in a menu'] },
    { label: 'Join two items', detail: 'With one of a pair set and the ring on the other. Again takes them apart.', buttons: ['R'], when: ['in a menu'] },
    { label: 'Go straight to an item', detail: 'With the ring open, point the stick at it instead of turning round to it.', buttons: ['L'], with: ['stick'], when: ['held', 'in a menu'] },
    { label: 'Read about an item', detail: 'The ring says what the thing it is on does.', buttons: ['A'], when: ['in a menu'] },
];
const moves: ReferenceRow[] = [
    { label: 'Roll', detail: 'Into a wall or a pole it knocks things down.', buttons: ['A'], when: ['running'] },
    { label: 'Jump attack', detail: 'Locked on, sword drawn, no direction. It hits harder than a swing and leaves you open.', buttons: ['A'], when: ['in battle'] },
    { label: 'Side-hop', detail: 'Locked on, with the stick to one side.', buttons: ['A'], when: ['in battle', 'with a direction'] },
    { label: 'Back-flip', detail: 'Locked on, with the stick pulled back.', buttons: ['A'], sequence: ['back'], when: ['in battle'] },
    { label: 'Spin attack', detail: 'Hold until the blade is ready, then let go. Turning the stick once round and pressing is quicker.', buttons: ['B'], when: ['held'] },
    { label: 'Put the sword away', detail: 'Stand still with nothing near.', buttons: ['A'], when: ['standing still'] },
    { label: 'Swim faster', detail: 'One stroke at a time, on the surface.', buttons: ['A'], when: ['in water'] },
    { label: 'Swim under water', detail: 'Dive, then hold it and steer with the stick.', buttons: ['A'], when: ['held', 'in water'], needs: ['zora-armor'], revealWhen: { has: 'zora-armor' } },
];
const taught = (label: SkillName, row: Omit<ReferenceRow, 'label' | 'revealWhen'>): ReferenceRow => ({
    label,
    ...row,
    revealWhen: eventSet(HIDDEN_SKILLS[label]),
});
const skills: ReferenceRow[] = [
    taught('Ending Blow', { detail: 'While a foe lies on the ground close by. It ends most of them at once.', buttons: ['A'], when: ['in battle'] }),
    taught('Shield Attack', { detail: 'Locked on. It hurts nothing, but knocks a guard aside and a shot back.', buttons: ['R'], when: ['in battle'] }),
    taught('Back Slice', { detail: 'Side-hop, press again to roll on round behind, then swing.', buttons: ['A'], when: ['in battle', 'with a direction', 'tapped twice'] }),
    taught('Helm Splitter', { detail: 'Right after a shield attack has shaken a foe: over its head, with a cut on the way.', buttons: ['A'], when: ['in battle'] }),
    taught('Mortal Draw', { detail: 'Sword put away, not locked on: wait until a foe is almost on you.', buttons: ['A'], when: ['standing still'] }),
    taught('Jump Strike', { detail: 'Locked on. Hold until the blade glows, then let go: all round where you land is hit.', buttons: ['A'], when: ['in battle', 'held'] }),
    taught('Great Spin', { detail: 'A spin attack that reaches further, while every heart is full.', buttons: ['B'], when: ['held'], also: ['Full hearts'] }),
];
const riding: ReferenceRow[] = [
    { label: 'Spur the horse', detail: 'A burst of speed; the spurs come back after a while. Fences need the speed.', buttons: ['A'], when: ['running'] },
    { label: 'Swing from the saddle', detail: 'To the side you lean. Hold it for a cut all round.', buttons: ['B'] },
    { label: 'Get down', detail: 'Once the horse stands.', buttons: ['A'], when: ['standing still'] },
];
const wolf: ReferenceRow[] = [
    { label: 'Bite', detail: 'Press on for more. At a big foe he may leap and hang on: keep pressing.', buttons: ['B'] },
    { label: 'Spin', detail: 'Turn the stick once round and press: all round him is hit.', buttons: ['B'], when: ['with a direction'] },
    { label: 'Midna’s field', detail: 'Hold it, let the dark ring touch every foe you mean to hit, and let go.', buttons: ['B'], when: ['held'], revealWhen: RIDER_HAS_HER_FIELD },
    { label: 'Dash', detail: 'A burst while you run.', buttons: ['A'], when: ['running'] },
    { label: 'Dodge', detail: 'Locked on, to the side or back.', buttons: ['A'], when: ['in battle', 'with a direction'] },
    { label: 'Tear a soul out', detail: 'When a ghost is down and the sign says Finish.', buttons: ['A'], when: ['at the right spot'] },
    { label: 'Leap with Midna', detail: 'Lock on where she floats ahead of you and calls.', buttons: ['A'], when: ['at the right spot'] },
    { label: 'Howl', detail: 'At a stone or in the grass that whistles. Hold it, and tilt the stick for a higher or a lower note.', buttons: ['A'], when: ['held', 'at the right spot'] },
    { label: 'Senses', detail: 'Shows ghosts, scents and soft ground, and dims the far view. Again turns them off.', buttons: ['X'] },
    { label: 'Dig', detail: 'Where the senses show the ground disturbed.', buttons: ['Y'], when: ['at the right spot'] },
];

const pad = 'gamecube';
/** The pad, a set of rows for each thing you may be doing. */
export const CONTROLS: ReferenceSection = {
    id: 'controls',
    title: 'Controls',
    badge: '',
    intro: 'The GameCube’s buttons. For a pad on the PC, see Dusklight’s buttons under How it works.',
    entries: [
        { id: 'how-buttons', title: 'Buttons', pad, rows: buttons },
        { id: 'how-moves', title: 'Moves', pad, rows: moves },
        { id: 'how-skills', title: 'What the golden wolf taught', revealWhen: { any: Object.values(HIDDEN_SKILLS).map(eventSet) }, pad, rows: skills },
        { id: 'how-horse', title: 'On horseback', pad, rows: riding },
        { id: 'how-wolf', title: 'The wolf’s moves', revealWhen: FIRST_WOLF, pad, rows: wolf },
        { id: 'how-screens', title: 'Items and map', pad, rows: screens },
    ],
};
