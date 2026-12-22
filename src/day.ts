// What a day's review items, events and states mean, apart from how the card draws it. Times are in seconds, as Frigate
// and Home Assistant's history give them.

/** What the pills choose between. `own` are the people seen as someone of the household came or left. */
export type Kind = "person" | "own" | "car" | "bark";

/** A review item from Frigate's `/api/review`. */
export interface Review {
    id: string;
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
    kind: Kind;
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

/** The start of the day `back` days ago, on the device's clock. */
export function dayStart(now: Date, back: number): number {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - back).getTime() / 1000;
}

export function clock(time: number): string {
    const date = new Date(time * 1000);
    return `${date.getHours()}.${String(date.getMinutes()).padStart(2, "0")}`;
}

export function dayName(now: Date, back: number): string {
    if (back === 0) return "Tänään";
    if (back === 1) return "Eilen";
    const date = new Date(dayStart(now, back) * 1000);
    return `${["su", "ma", "ti", "ke", "to", "pe", "la"][date.getDay()]} ${date.getDate()}.${date.getMonth() + 1}.`;
}

function kindOf({ severity, data }: Review): Exclude<Kind, "own"> | undefined {
    if (severity === "alert" && data.objects?.includes("person")) return "person";
    if (severity === "alert" && data.objects?.includes("car")) return "car";
    return data.audio?.includes("bark") ? "bark" : undefined;
}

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

/** The day's visits, the newest first. `away` are the cameras elsewhere, where a move at home means nothing. */
export function visitsOf(reviews: Review[], moves: Move[], away: Set<string>, now: number): Visit[] {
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
    for (const visit of visits) {
        if (visit.kind !== "person" || away.has(visit.camera)) continue;
        // A phone at the edge of home comes and goes a few times in a row, so each one's nearest move speaks for them.
        const nearest = new Map<string, Move>();
        for (const move of moves.filter((move) => near(move, visit.start, visit.end))) {
            const other = nearest.get(move.person);
            if (!other || Math.abs(move.at - visit.start) < Math.abs(other.at - visit.start)) nearest.set(move.person, move);
        }
        visit.moves = [...nearest.values()];
        if (visit.moves.length) visit.kind = "own";
    }
    return visits.sort((a, b) => b.start - a.start);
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

/** When none of a lane's cameras gave a picture. Drops one after another are one outage, and a lone short one is none. */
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
    const label = visit.kind === "own" ? "person" : visit.kind;
    const worth = ({ data }: TrackedObject) => (data.top_score ?? 0) * Math.sqrt(data.box![2] * data.box![3]);
    return visit.reviews
        .flatMap(({ data }) => data.detections ?? [])
        .flatMap((id) => objects.get(id) ?? [])
        .filter((object) => object.label === label && object.has_snapshot && object.data.box)
        .reduce<TrackedObject | undefined>((best, object) => (best && worth(best) >= worth(object) ? best : object), undefined);
}

/** The most pictures at once. With more visits than this, the last place leads to the rest. */
const PAGE = 9;

/** The visits on a page of the mosaic, and the ones left for the pages after it. */
export function pageOf<T>(visits: T[], page: number): { shown: T[]; left: T[] } {
    const rest = visits.slice(page * (PAGE - 1));
    return rest.length > PAGE ? { shown: rest.slice(0, PAGE - 1), left: rest.slice(PAGE - 1) } : { shown: rest, left: [] };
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
