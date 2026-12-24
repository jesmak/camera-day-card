/**
 * What a day's review items, events and states mean, apart from how the card draws it. Times are in seconds, as Frigate
 * and Home Assistant's history give them.
 */
import { OWN, PERSON } from "./kinds";
import type { Kind } from "./kinds";

/** A review item from Frigate's `/api/review`. */
export interface Review {
    id: string;
    /** Frigate's name for the camera in the answer, and the camera's entity once the card has it. */
    camera: string;
    start_time: number;
    /** null while it goes on */
    end_time: number | null;
    severity: string;
    data: { detections?: string[]; objects?: string[]; audio?: string[] };
}

/** A tracked object from Frigate's `/api/events`. The box is its left, top, width and height as shares of the frame. */
export interface TrackedObject {
    id: string;
    label: string;
    has_snapshot: boolean;
    data: { top_score?: number | null; box?: [number, number, number, number] | null };
}

/** A state in the answer of `history/history_during_period`. */
export interface HistoryState {
    s: string;
    lu: number;
    lc?: number;
}

export type Span = [from: number, to: number];

/** Someone of the household coming home or leaving. */
export interface Move {
    person: string;
    at: number;
    home: boolean;
}

/** One or more review items of a kind on one camera, close enough to each other to be one visit. */
export interface Visit {
    key: string;
    /** The kind's label. */
    kind: string;
    camera: string;
    start: number;
    end: number;
    reviews: Review[];
    moves: Move[];
}

/** Review items of a kind on a camera are one visit when the next starts this soon after the last ended. */
const VISIT_GAP = 10 * 60;

/**
 * How near a move a person is seen for the two to go together. The phones tell of a departure only once they are some
 * way off, and of an arrival often before the door is reached.
 */
const LEAVING = { before: 15 * 60, after: 2 * 60 };
const COMING = { before: 5 * 60, after: 10 * 60 };

/** Outages this close to each other are drawn as one, and what is then still this short isn't drawn. */
const OUTAGE_GAP = 10 * 60;
const OUTAGE_LEAST = 3 * 60;

/** Whether a person was home, change by change. A tracker that knows nothing for a while changes nothing. */
function known(states: HistoryState[]): HistoryState[] {
    return states.filter(({ s }) => s !== "unknown" && s !== "unavailable");
}

const timeOf = (state: HistoryState): number => state.lc ?? state.lu;

export function movesOf(people: Record<string, HistoryState[]>): Move[] {
    return Object.entries(people).flatMap(([person, states]) =>
        known(states).flatMap((state, index, all) => {
            const home = state.s === "home";
            return index > 0 && home !== (all[index - 1]!.s === "home") ? [{ person, at: timeOf(state), home }] : [];
        }),
    );
}

function near(move: Move, start: number, end: number): boolean {
    const { before, after } = move.home ? COMING : LEAVING;
    return end >= move.at - before && start <= move.at + after;
}

/** Each one's move nearest to a visit, as a phone at the edge of home comes and goes a few times in a row. */
function movesNear(moves: Move[], { start, end }: Visit): Move[] {
    const nearest = new Map<string, Move>();
    for (const move of moves.filter((move) => near(move, start, end))) {
        const other = nearest.get(move.person);
        if (!other || Math.abs(move.at - start) < Math.abs(other.at - start)) nearest.set(move.person, move);
    }
    return [...nearest.values()];
}

/**
 * The labels a review item is about. Frigate adds "-verified" to an object it has recognized, such as a face it knows,
 * and writes a car with a known logo by the logo, so the label is also read from the tracked objects themselves.
 */
function labelsIn({ data }: Review, objects: Map<string, TrackedObject>): Set<string> {
    const tracked = (data.detections ?? []).flatMap((id) => objects.get(id)?.label ?? []);
    return new Set([...(data.objects ?? []).map((label) => label.replace(/-verified$/, "")), ...(data.audio ?? []), ...tracked]);
}

/** The review items as visits, the oldest first. `kindOf` gives an item's kind, or none to leave it out. */
function grouped(reviews: Review[], now: number, kindOf: (review: Review) => string | undefined): Visit[] {
    const visits: Visit[] = [];
    const last = new Map<string, Visit>();
    for (const review of [...reviews].sort((a, b) => a.start_time - b.start_time)) {
        const kind = kindOf(review);
        if (!kind) continue;
        const series = `${kind} ${review.camera}`;
        const end = review.end_time ?? now;
        const open = last.get(series);
        if (open && review.start_time - open.end < VISIT_GAP) {
            open.end = Math.max(open.end, end);
            open.reviews.push(review);
            continue;
        }
        const visit = { key: review.id, kind, camera: review.camera, start: review.start_time, end, reviews: [review], moves: [] };
        last.set(series, visit);
        visits.push(visit);
    }
    return visits;
}

export interface DayData {
    reviews: Review[];
    objects: Map<string, TrackedObject>;
    moves: Move[];
    /** The cameras elsewhere, where a move at home means nothing. */
    away: Set<string>;
    now: number;
}

/**
 * The day's visits of the kinds that are on, the newest first. An item with several labels is of the first kind that is
 * on, so a car someone gets out of is a person, and a car while the people are off.
 */
export function visitsOf({ reviews, objects, moves, away, now }: DayData, kinds: Kind[], on: Set<string>): Visit[] {
    const labels = new Map(reviews.map((review) => [review, labelsIn(review, objects)]));
    const has = (review: Review, label: string, { alertsOnly }: Kind) =>
        labels.get(review)!.has(label) && (!alertsOnly || review.severity === "alert");
    // The household's sightings are found among everyone's first, whichever of the two are on.
    const own = new Map<Review, Move[]>();
    const household = kinds.find(({ label }) => label === OWN);
    if (household) {
        for (const visit of grouped(reviews, now, (review) => (has(review, PERSON, household) ? OWN : undefined))) {
            const near = away.has(visit.camera) ? [] : movesNear(moves, visit);
            if (near.length) visit.reviews.forEach((review) => own.set(review, near));
        }
    }
    const isOf = (review: Review, kind: Kind) => {
        if (kind.label === OWN) return own.has(review);
        return has(review, kind.label, kind) && !(kind.label === PERSON && own.has(review));
    };
    const chosen = kinds.filter(({ label }) => on.has(label));
    return grouped(reviews, now, (review) => chosen.find((kind) => isOf(review, kind))?.label)
        .map((visit) => ({ ...visit, moves: visit.kind === OWN ? own.get(visit.reviews[0]!)! : [] }))
        .sort((a, b) => b.start - a.start);
}

/** When every one of the entities was in a state that passes the test. One with no history never does. */
function together(histories: HistoryState[][], test: (state: string) => boolean, from: number, to: number): Span[] {
    const times = [...new Set([from, ...histories.flat().map(timeOf)])].filter((time) => time >= from && time < to).sort((a, b) => a - b);
    const spans: Span[] = [];
    times.forEach((time, index) => {
        const all =
            histories.length > 0 && histories.every((states) => test(states.filter((state) => timeOf(state) <= time).at(-1)?.s ?? ""));
        if (!all) return;
        const end = times[index + 1] ?? to;
        const last = spans.at(-1);
        if (last?.[1] === time) last[1] = end;
        else spans.push([time, end]);
    });
    return spans;
}

/** When nobody was home. */
export function emptyHome(people: HistoryState[][], from: number, to: number): Span[] {
    return together(people.map(known), (state) => state !== "" && state !== "home", from, to);
}

/** When none of a timeline's cameras gave a picture. Drops one after another are one outage, and a lone short one is none. */
export function outagesOf(cameras: HistoryState[][], from: number, to: number): Span[] {
    const joined: Span[] = [];
    for (const [start, end] of together(cameras, (state) => state === "unavailable", from, to)) {
        const last = joined.at(-1);
        if (last && start - last[1] < OUTAGE_GAP) last[1] = end;
        else joined.push([start, end]);
    }
    return joined.filter(([start, end]) => end - start >= OUTAGE_LEAST);
}

/** The visit's clearest picture: a large and certain object rather than a small or doubtful one. */
export function bestObject(visit: Visit, objects: Map<string, TrackedObject>): TrackedObject | undefined {
    const label = visit.kind === OWN ? PERSON : visit.kind;
    const worth = ({ data }: TrackedObject) => (data.top_score ?? 0) * Math.sqrt(data.box![2] * data.box![3]);
    return visit.reviews
        .flatMap(({ data }) => data.detections ?? [])
        .flatMap((id) => objects.get(id) ?? [])
        .filter((object) => object.label === label && object.has_snapshot && object.data.box)
        .reduce<TrackedObject | undefined>((best, object) => (best && worth(best) >= worth(object) ? best : object), undefined);
}

/** The most pictures at once: three rows of them, or two in a card whose pictures have only two of its rows. */
export const mostPictures = (pictureRows: number): number => (pictureRows < 3 ? 6 : 9);

/** The visits on a page of the mosaic, and the ones left for the pages after it, which its last place leads to. */
export function pageOf<T>(visits: T[], page: number, most: number): { shown: T[]; left: T[] } {
    const rest = visits.slice(page * (most - 1));
    return rest.length > most ? { shown: rest.slice(0, most - 1), left: rest.slice(most - 1) } : { shown: rest, left: [] };
}

/** The mosaic's columns and rows by the number of pictures, and how many of each the first, the newest, takes. */
export const GRID: Record<number, [columns: number, rows: number, wide?: number, high?: number]> = {
    1: [1, 1],
    2: [2, 1],
    3: [2, 2, 1, 2],
    4: [2, 2],
    5: [3, 2, 2, 1],
    6: [3, 2],
    7: [4, 2, 2, 1],
    8: [3, 3, 2, 1],
    9: [3, 3],
};

/** Where `object-position` puts a picture that covers its box, for the point `at` (a share of the picture) to be in the middle. */
export function aim(at: number, picture: number, box: number): number {
    const over = picture - box;
    return over < 1 ? 50 : Math.max(0, Math.min(1, (at * picture - box / 2) / over)) * 100;
}
