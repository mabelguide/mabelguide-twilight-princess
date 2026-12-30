import { guard, type Condition, type Walkthrough } from '@mabelguide/sdk';
import { ELDIN_CHAPTERS } from './eldin.js';
import { LANAYRU_CHAPTERS } from './lanayru.js';
import { MIRROR_CHAPTERS } from './mirror.js';
import { ORDON_CHAPTERS } from './ordon.js';
import { SKY_CHAPTERS } from './sky.js';
import { placeNamed, type StoryChapter, type StoryStep } from './step.js';

/*
 * The main story from the first day to the last fight, a chapter for each stretch of it. What a step
 * says is done, it has from its own moment in the save, or from any later step of its chapter that
 * can't come first; the chapter's end closes them all. A step the story goes on without is ticked by its own moment only. So one missed bit never holds Next back.
 */

export const STORY: readonly StoryChapter[] = [
    ...ORDON_CHAPTERS,
    ...ELDIN_CHAPTERS,
    ...LANAYRU_CHAPTERS,
    ...MIRROR_CHAPTERS,
    ...SKY_CHAPTERS,
];

type Step = Walkthrough['chapters'][number]['steps'][number];

/** The Map's pin for the spot a step ends at. */
export const goalPinId = (step: StoryStep): string | undefined => (step.goal ? `goal_${step.id}` : undefined);

const anyOf = (conditions: readonly Condition[]): Condition => {
    const [only, ...more] = conditions;
    guard(only !== undefined, 'nothing to be any of');
    return more.length === 0 ? only : { any: [...conditions] };
};

/** A chapter's own end: its last step with a moment in the save. */
function endOf(chapter: StoryChapter): readonly Condition[] {
    const done = chapter.steps.flatMap(s => (s.done ? [s.done] : [])).at(-1);
    guard(done, `${chapter.id}: no step of it is ever done`);
    return done;
}

function doneOf(chapter: StoryChapter, i: number): Condition | undefined {
    const own = chapter.steps[i]?.done;
    if (!own) return undefined;
    if (chapter.steps[i]?.isOptional) return anyOf(own);
    const later = chapter.steps.slice(i + 1).flatMap(s => (s.isLoose ? [] : (s.done ?? [])));
    const all = new Map([...own, ...later].map(c => [JSON.stringify(c), c]));
    return anyOf([...all.values()]);
}

function stepOf(chapter: StoryChapter, i: number, reached: Condition | undefined): Step {
    const step = chapter.steps[i];
    guard(step, `${chapter.id} has no step ${i}`);
    const own = doneOf(chapter, i);
    /* a step done ahead of the story is ticked once its chapter is reached: the app names any chapter
     * with a tick in it, however far ahead */
    const done = own && reached ? { all: [reached, own] } : own;
    const pinId = goalPinId(step);
    const place = step.goal?.in ?? step.place;
    return {
        id: step.id,
        title: step.title,
        text: step.text,
        ...(done ? { done } : {}),
        ...(step.needs ? { needs: [...step.needs] } : {}),
        ...(pinId === undefined ? {} : { pinId }),
        ...(place === undefined ? {} : { locationId: placeNamed(place).id }),
        ...(step.revealWhen ? { revealWhen: step.revealWhen } : {}),
    };
}

/** While a step is Next, as the app picks it: every chapter before its own is over, and so is every step
 * before it, and it is not. */
export function isNext(id: string): Condition {
    const n = STORY.findIndex(c => c.steps.some(s => s.id === id));
    const chapter = STORY[n];
    guard(chapter, `no step is called "${id}"`);
    const at = chapter.steps.findIndex(s => s.id === id);
    const before = chapter.steps.slice(0, at).flatMap((_, i) => doneOf(chapter, i) ?? []);
    const own = doneOf(chapter, at);
    guard(own, `${id}: the save never says it is done`);
    return {
        all: [
            ...STORY.slice(0, n).map(c => anyOf(endOf(c))),
            ...before,
            { not: { any: [own, ...endOf(chapter)] } },
        ],
    };
}

/** What says a chapter is reached: the one before it is over, or a step of it is done. */
export function chapterReached(id: string): Condition {
    const n = STORY.findIndex(c => c.id === id);
    const [before, chapter] = [STORY[n - 1], STORY[n]];
    guard(before && chapter, `no chapter "${id}" comes after another`);
    return anyOf([...endOf(before), ...chapter.steps.flatMap(s => s.done ?? [])]);
}

export const walkthrough: Walkthrough = {
    chapters: STORY.map((chapter, n) => {
        const before = STORY[n - 1];
        const reached = before && anyOf(endOf(before));
        const steps = chapter.steps.map((_, i) => stepOf(chapter, i, reached));
        return {
            id: chapter.id,
            title: chapter.title,
            locationId: placeNamed(chapter.place).id,
            /* a chapter's title and steps tell what is coming: held back until the one before is over */
            ...(reached ? { revealWhen: reached } : {}),
            steps,
        };
    }),
};
