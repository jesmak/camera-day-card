import { describe, expect, it } from "vitest";
import { GRID, aim, bestObject, emptyHome, movesOf, outagesOf, pageOf, visitsOf } from "../src/day";
import type { HistoryState, Review, TrackedObject } from "../src/day";

const MINUTE = 60;
const HOUR = 3600;

let made = 0;
function review(start: number, minutes: number | null, data: Review["data"] = { objects: ["person"] }, camera = "door"): Review {
    const severity = data.objects?.length ? "alert" : "detection";
    return { id: `r${++made}`, camera, start_time: start, end_time: minutes === null ? null : start + minutes * MINUTE, severity, data };
}

const states = (...list: [at: number, state: string][]): HistoryState[] => list.map(([lu, s]) => ({ lu, s }));
const visits = (reviews: Review[], people: Record<string, HistoryState[]> = {}, away: string[] = []) =>
    visitsOf(reviews, movesOf(people), new Set(away), 100 * HOUR);

describe("visits", () => {
    it("joins alerts less than ten minutes apart on one camera, the newest visit first", () => {
        const found = visits([
            review(HOUR, 1),
            review(HOUR + 10 * MINUTE, 1),
            review(HOUR + 21 * MINUTE, 1),
            review(HOUR, 1, undefined, "yard"),
        ]);
        expect(found.map(({ camera, start, reviews }) => [camera, start / MINUTE, reviews.length])).toEqual([
            ["door", 81, 1],
            ["door", 60, 2],
            ["yard", 60, 1],
        ]);
    });

    it("tells people, cars and barking apart, and leaves the rest out", () => {
        const found = visits([
            review(1 * HOUR, 1, { objects: ["car", "person"], audio: ["bark"] }),
            review(2 * HOUR, 1, { objects: ["car"], audio: ["bark"] }),
            review(3 * HOUR, 1, { objects: [], audio: ["bark"] }),
            review(4 * HOUR, 1, { objects: ["bird"] }),
        ]);
        expect(found.map(({ kind }) => kind)).toEqual(["bark", "car", "person"]);
    });

    it("lets a visit still going on last until now", () => {
        expect(visits([review(HOUR, null)])[0]!.end).toBe(100 * HOUR);
    });
});

describe("own comings and goings", () => {
    const left = { "person.a": states([0, "home"], [10 * HOUR, "not_home"]) };
    const came = { "person.a": states([0, "not_home"], [10 * HOUR, "home"]) };
    const kindAt = (minutes: number, people: Record<string, HistoryState[]>, away: string[] = []) =>
        visits([review(10 * HOUR + minutes * MINUTE, 1)], people, away)[0]!.kind;

    it("takes someone seen a quarter of an hour before a departure, but not long after it", () => {
        expect([-17, -15, 2, 3].map((minutes) => kindAt(minutes, left))).toEqual(["person", "own", "own", "person"]);
    });

    it("takes someone seen until ten minutes after an arrival", () => {
        expect([-7, -5, 10, 11].map((minutes) => kindAt(minutes, came))).toEqual(["person", "own", "own", "person"]);
    });

    it("tells each one's nearest move when a phone comes and goes at the edge of home", () => {
        const people = {
            "person.a": states([0, "home"], [HOUR, "not_home"], [HOUR + 3 * MINUTE, "home"], [HOUR + 6 * MINUTE, "not_home"]),
            "person.b": states([0, "not_home"], [HOUR + 5 * MINUTE, "home"]),
        };
        const [visit] = visits([review(HOUR + 2 * MINUTE, 1)], people);
        expect(visit!.moves.map(({ person, at, home }) => [person, at / MINUTE, home])).toEqual([
            ["person.a", 63, true],
            ["person.b", 65, true],
        ]);
    });

    it("never takes someone on a camera elsewhere", () => {
        expect(kindAt(0, left, ["door"])).toBe("person");
    });

    it("sees no move in a tracker that was lost for a while or moved between two places away", () => {
        const people = {
            "person.a": states([0, "home"], [HOUR, "unavailable"], [2 * HOUR, "home"], [3 * HOUR, "Work"], [4 * HOUR, "not_home"]),
        };
        expect(movesOf(people)).toEqual([{ person: "person.a", at: 3 * HOUR, home: false }]);
    });
});

describe("an empty home", () => {
    it("is when everyone is away, from the day's start on", () => {
        const a = states([-HOUR, "not_home"], [5 * HOUR, "home"], [8 * HOUR, "Work"]);
        const b = states([-HOUR, "home"], [2 * HOUR, "not_home"], [9 * HOUR, "unknown"], [10 * HOUR, "home"]);
        expect(emptyHome([a, b], 0, 24 * HOUR)).toEqual([
            [2 * HOUR, 5 * HOUR],
            [8 * HOUR, 10 * HOUR],
        ]);
    });

    it("is never claimed when someone's whereabouts aren't known, or nobody is followed", () => {
        expect(emptyHome([states([0, "not_home"]), []], 0, HOUR)).toEqual([]);
        expect(emptyHome([], 0, HOUR)).toEqual([]);
    });
});

describe("outages", () => {
    it("joins a flapping camera's drops and leaves a lone short one out", () => {
        const flapping = [0, 4, 8].flatMap((minute): [number, string][] => [
            [HOUR + minute * MINUTE, "unavailable"],
            [HOUR + (minute + 1) * MINUTE, "streaming"],
        ]);
        const camera = states([0, "streaming"], ...flapping, [5 * HOUR, "unavailable"], [5 * HOUR + MINUTE, "streaming"]);
        expect(outagesOf([camera], 0, 24 * HOUR)).toEqual([[HOUR, HOUR + 9 * MINUTE]]);
    });

    it("is one only while every camera of the lane is down", () => {
        const first = states([0, "unavailable"], [4 * HOUR, "streaming"]);
        const second = states([0, "streaming"], [2 * HOUR, "unavailable"]);
        expect(outagesOf([first, second], 0, 24 * HOUR)).toEqual([[2 * HOUR, 4 * HOUR]]);
    });
});

describe("a visit's picture", () => {
    it("is of its largest and surest object that has one", () => {
        const object = (id: string, size: number, top_score: number, rest: Partial<TrackedObject> = {}): [string, TrackedObject] => [
            id,
            { id, label: "person", has_snapshot: true, data: { top_score, box: [0, 0, size, size] }, ...rest },
        ];
        const objects = new Map([
            object("small", 0.1, 0.9),
            object("large", 0.4, 0.8),
            object("car", 0.9, 0.9, { label: "car" }),
            object("lost", 0.9, 0.9, { has_snapshot: false }),
        ]);
        const [visit] = visits([review(HOUR, 1, { objects: ["person", "car"], detections: ["small", "large", "car", "lost", "expired"] })]);
        expect(bestObject(visit!, objects)?.id).toBe("large");
        expect(bestObject(visit!, new Map())).toBeUndefined();
    });

    it("is moved so that its object is in the middle, as far as the picture goes", () => {
        expect(aim(0.5, 200, 100)).toBe(50);
        expect(aim(0.6, 200, 100)).toBe(70);
        expect([aim(0.05, 200, 100), aim(0.95, 200, 100), aim(0.9, 100, 100)]).toEqual([0, 100, 50]);
    });
});

describe("the mosaic's pages", () => {
    const numbers = (count: number) => Array.from({ length: count }, (_, index) => index);

    it("shows nine at once, and from the tenth on eight with the rest behind the last place", () => {
        expect(pageOf(numbers(9), 0)).toEqual({ shown: numbers(9), left: [] });
        expect(pageOf(numbers(10), 0)).toEqual({ shown: numbers(8), left: [8, 9] });
    });

    it("goes through every visit once", () => {
        for (const count of [1, 9, 10, 17, 18, 40]) {
            const seen: number[] = [];
            for (let page = 0; ; page++) {
                const { shown, left } = pageOf(numbers(count), page);
                seen.push(...shown);
                if (!left.length) break;
            }
            expect(seen).toEqual(numbers(count));
        }
    });

    it("has a grid without holes for every number of pictures", () => {
        for (const count of numbers(9).map((index) => index + 1)) {
            const [columns, rows, wide = 1, high = 1] = GRID[count]!;
            expect(columns * rows - (wide * high - 1), `${count} pictures`).toBe(count);
        }
    });
});
