import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/camera-day-card";
import type { Review } from "../src/day";

type Card = HTMLElement & {
    setConfig(config: Record<string, unknown>): void;
    getGridOptions(): { rows: number };
    hass?: unknown;
    updateComplete: Promise<boolean>;
};

const CONFIG = {
    type: "custom:camera-day-card",
    people: ["person.a"],
    lanes: [
        { name: "Ovi", cameras: { door: "Ovi" } },
        { name: "Piha", cameras: { yard: "Piha" } },
    ],
};
const NOW = new Date(2026, 4, 20, 22, 0);
const at = (hour: number, minute = 0, day = 20) => new Date(2026, 4, day, hour, minute).getTime() / 1000;

function review(start: number, camera = "door", objects = ["person"]): Review {
    return {
        id: `${start}`,
        camera,
        start_time: start,
        end_time: start + 30,
        severity: "alert",
        data: { objects, detections: [`object-${start}`] },
    };
}

/** Frigate and the recorder with these answers, and every message the card sent them. */
function house(reviews: Review[], history: Record<string, { s: string; lu: number }[]> = {}, objects: unknown[] = []) {
    const sent: Record<string, unknown>[] = [];
    return {
        sent,
        states: { "person.a": { attributes: { friendly_name: "Aino" } } },
        callWS: async (message: Record<string, unknown>) => {
            sent.push(message);
            if (message.type === "auth/sign_path") return { path: `${message.path as string}#signed` };
            if (message.type === "history/history_during_period") return history;
            if (message.type === "frigate/events/get") return JSON.stringify(objects);
            const { after, before } = message as { after: number; before: number };
            return JSON.stringify(reviews.filter(({ start_time }) => start_time >= after && start_time < before));
        },
    };
}

async function settle(card: Card): Promise<void> {
    for (let round = 0; round < 5; round++) {
        await vi.advanceTimersByTimeAsync(0);
        await card.updateComplete;
    }
}

async function show(hass: unknown, config: Record<string, unknown> = {}): Promise<Card> {
    const card = document.createElement("camera-day-card") as Card;
    card.setConfig({ ...CONFIG, ...config });
    card.hass = hass;
    document.body.append(card);
    await settle(card);
    return card;
}

const all = (card: Card, selector: string) => [...card.shadowRoot!.querySelectorAll<HTMLElement>(selector)];
const texts = (card: Card, selector: string) => all(card, selector).map((found) => found.textContent!.replace(/\s+/g, " ").trim());

async function press(card: Card, selector: string, index = 0): Promise<void> {
    all(card, selector)[index]!.click();
    await settle(card);
}

beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
});

afterEach(() => {
    document.body.innerHTML = "";
    vi.useRealTimers();
});

describe("the camera day card", () => {
    it("shows everyone else at once, and the household's own dimmed on the lanes and behind their pill", async () => {
        const history = {
            "person.a": [
                { s: "home", lu: at(0) },
                { s: "not_home", lu: at(8) },
            ],
        };
        const card = await show(house([review(at(7, 55)), review(at(12)), review(at(15), "yard")], history));
        expect(texts(card, ".tile")).toEqual(["15.00 Piha", "12.00 Ovi"]);
        expect(all(card, ".mark")).toHaveLength(3);
        expect(all(card, ".mark.dim")).toHaveLength(1);
        await press(card, ".look-pill", 1);
        expect(texts(card, ".tile")).toEqual(["7.55"]);
        expect(all(card, ".mark")).toHaveLength(1);
        expect(all(card, ".mark.dim")).toHaveLength(0);
        await press(card, ".tile");
        expect(texts(card, ".notes .plate")).toEqual(["7.55 Ovi", "Aino lähti"]);
    });

    it("leads to the rest from the ninth place, and back", async () => {
        const card = await show(house(Array.from({ length: 12 }, (_, index) => review(at(index + 1)))));
        expect(texts(card, ".tile").slice(-2)).toEqual(["5.00", "+4"]);
        expect(all(card, ".track .mark")).toHaveLength(12);
        await press(card, ".rest");
        expect(texts(card, ".tile")).toEqual(["4.00", "3.00", "2.00", "1.00"]);
        await press(card, ".corner");
        expect(texts(card, ".tile")).toHaveLength(9);
    });

    it("enlarges the visit nearest the pointer on the lanes, and keeps it once pressed", async () => {
        const card = await show(house([review(at(6)), review(at(18))]));
        const box = (left: number, top: number, width: number, height: number) => () =>
            ({ left, top, width, height, bottom: top + height }) as DOMRect;
        all(card, ".track").forEach((track, index) => (track.getBoundingClientRect = box(0, index * 20, 240, 14)));
        const point = async (type: string, clientX: number) => {
            all(card, ".lanes")[0]!.dispatchEvent(new MouseEvent(type, { clientX, clientY: 5 }));
            await settle(card);
        };
        await point("pointermove", 70);
        expect(texts(card, ".notes .plate")).toEqual(["6.00 Ovi"]);
        await point("pointermove", 170);
        expect(texts(card, ".notes .plate")).toEqual(["18.00 Ovi"]);
        await point("pointerleave", 170);
        expect(all(card, ".tile")).toHaveLength(2);
        await point("pointerup", 70);
        await point("pointerleave", 70);
        expect(texts(card, ".notes .plate")).toEqual(["6.00 Ovi"]);
        await press(card, ".later");
        expect(texts(card, ".notes .plate")).toEqual(["18.00 Ovi"]);
        await press(card, ".corner");
        expect(all(card, ".tile")).toHaveLength(2);
    });

    it("says when someone was seen with nobody home", async () => {
        const history = {
            "person.a": [
                { s: "home", lu: at(0) },
                { s: "not_home", lu: at(8) },
            ],
        };
        const card = await show(house([review(at(12))], history));
        expect(all(card, ".tile .alone")).toHaveLength(1);
        await press(card, ".tile");
        expect(texts(card, ".notes .plate")).toEqual(["12.00 Ovi", "Ketään ei kotona"]);
    });

    it("falls back to the review item's own picture when the snapshot is gone", async () => {
        const start = at(12);
        const object = { id: `object-${start}`, label: "person", has_snapshot: true, data: { top_score: 0.8, box: [0.1, 0.1, 0.2, 0.4] } };
        const card = await show(house([review(start)], {}, [object]));
        const source = () => all(card, ".tile img")[0]?.getAttribute("src");
        expect(source()).toContain(`/snapshot/object-${start}?`);
        all(card, ".tile img")[0]!.dispatchEvent(new Event("error"));
        await settle(card);
        expect(source()).toContain(`/clips/review/thumb-door-${start}.webp`);
        all(card, ".tile img")[0]!.dispatchEvent(new Event("error"));
        await settle(card);
        expect(source()).toBeUndefined();
        expect(all(card, ".gone")).toHaveLength(1);
    });

    it("steps back a day at a time, no further than its days", async () => {
        const card = await show(house([review(at(12)), review(at(9, 0, 19))]), { days: 3 });
        const day = () => texts(card, ".date")[0];
        expect(day()).toBe("Tänään");
        await press(card, ".stepper .round");
        expect([day(), ...texts(card, ".tile")]).toEqual(["Eilen", "9.00"]);
        await press(card, ".stepper .round");
        expect([day(), ...texts(card, ".look-message")]).toEqual(["ma 18.5.", "Ei ihmisiä"]);
        expect((all(card, ".stepper .round")[0] as HTMLButtonElement).disabled).toBe(true);
    });

    it("asks for today again each minute, and keeps what it has when that fails", async () => {
        const hass = house([review(at(12))]);
        const card = await show(hass);
        const asked = () => hass.sent.filter(({ type }) => type === "frigate/reviews/get").length;
        await vi.advanceTimersByTimeAsync(60_000);
        expect(asked()).toBe(2);
        const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
        hass.callWS = async () => Promise.reject(new Error("offline"));
        await vi.advanceTimersByTimeAsync(60_000);
        await settle(card);
        expect(warn).toHaveBeenCalled();
        expect(texts(card, ".tile")).toEqual(["12.00"]);
    });

    it("says so when it has never had an answer", async () => {
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
        const card = await show({ states: {}, callWS: async () => Promise.reject(new Error("offline")) });
        expect(texts(card, ".stage")).toEqual(["Tiedot eivät ole juuri nyt saatavilla"]);
    });

    it("refuses a config without lanes or with a height it can't have", () => {
        const card = document.createElement("camera-day-card") as Card;
        expect(() => card.setConfig({ type: "x" })).toThrow("lanes");
        expect(() => card.setConfig({ ...CONFIG, rows: 3 })).toThrow("rows");
        card.setConfig({ ...CONFIG, rows: 8 });
        expect(card.getGridOptions().rows).toBe(8);
    });
});
