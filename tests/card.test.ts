import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubConfig } from "../src/camera-day-card";
import type { Review } from "../src/day";
import type { HomeAssistant } from "../src/hass";

type Card = HTMLElement & {
    setConfig(config: Record<string, unknown>): void;
    getGridOptions(): Record<string, number>;
    hass?: unknown;
    updateComplete: Promise<boolean>;
};

const CONFIG = {
    type: "custom:camera-day-card",
    people: ["person.a"],
    cameras: ["camera.door", { entity: "camera.yard", name: "Piha" }],
};
const NOW = new Date(2026, 4, 20, 22, 0);
const at = (hour: number, minute = 0, day = 20) => new Date(2026, 4, day, hour, minute).getTime() / 1000;

function review(start: number, camera = "front_door", objects = ["person"], severity = "alert"): Review {
    return {
        id: `${start}`,
        camera,
        start_time: start,
        end_time: start + 30,
        severity,
        data: { objects, detections: [`object-${start}`] },
    };
}

/** Frigate's entities, whose names for the cameras differ from Home Assistant's. */
const REGISTRY: Record<string, [uniqueId: string, device: string]> = {
    "camera.door": ["e1:camera:front_door", "door"],
    "camera.yard": ["e1:camera:back_yard", "yard"],
    "binary_sensor.door_person": ["e1:occupancy_sensor:front_door_person", "door"],
    "binary_sensor.door_car": ["e1:occupancy_sensor:front_door_car", "door"],
    "binary_sensor.yard_dog": ["e1:occupancy_sensor:back_yard_dog", "yard"],
    "camera.cottage": ["e2:camera:front_door", "cottage"],
};

/**
 * A house with these answers from Frigate and the recorder, every message the card sent, and another Frigate at a cottage,
 * whose camera has the same name.
 */
function house(
    reviews: Review[],
    history: Record<string, { s: string; lu: number }[]> = {},
    objects: unknown[] = [],
    cottage: Review[] = [],
) {
    const sent: Record<string, unknown>[] = [];
    let signatures = 0;
    const attributes: Record<string, Record<string, unknown>> = {
        "camera.door": { friendly_name: "Ovi", client_id: "home", camera_name: "front_door" },
        "camera.yard": { friendly_name: "Back yard", client_id: "home", camera_name: "back_yard" },
        "camera.cottage": { friendly_name: "Mökki", client_id: "cottage", camera_name: "front_door" },
        "person.a": { friendly_name: "Aino" },
    };
    return {
        sent,
        connection: new EventTarget(),
        connected: true,
        language: "fi",
        locale: { language: "fi", time_format: "language" },
        states: Object.fromEntries(
            [...Object.keys(REGISTRY), "person.a"].map((id) => [id, { entity_id: id, state: "on", attributes: attributes[id] ?? {} }]),
        ),
        entities: Object.fromEntries(
            Object.entries(REGISTRY).map(([id, [, device_id]]) => [id, { entity_id: id, device_id, platform: "frigate" }]),
        ),
        callWS: async (message: Record<string, unknown>): Promise<unknown> => {
            sent.push(message);
            if (message.type === "config/entity_registry/get_entries")
                return Object.fromEntries((message.entity_ids as string[]).map((id) => [id, { unique_id: REGISTRY[id]![0] }]));
            if (message.type === "auth/sign_path") return { path: `${message.path as string}#${++signatures}` };
            if (message.type === "history/history_during_period") return history;
            if (message.type === "frigate/events/get") return JSON.stringify(objects);
            const { instance_id, after, before } = message as { instance_id: string; after: number; before: number };
            // Frigate has every review item that was going on at some point of the time asked for.
            const found = instance_id === "home" ? reviews : cottage;
            return JSON.stringify(found.filter(({ start_time, end_time }) => start_time < before && (!end_time || end_time > after)));
        },
    };
}

const left = {
    "person.a": [
        { s: "home", lu: at(0) },
        { s: "not_home", lu: at(8) },
    ],
};

async function settle(card: Card): Promise<void> {
    for (let round = 0; round < 8; round++) {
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
    vi.restoreAllMocks();
});

describe("the types", () => {
    it("are turned on and off one by one, the people first, and the household's visits are nowhere while theirs is off", async () => {
        const visits = [review(at(7, 55)), review(at(12)), review(at(15), "back_yard", ["dog"], "detection")];
        const card = await show(house(visits, left));
        expect(texts(card, ".look-pill")).toEqual(["Ihmiset", "Omat", "Autot", "Koirat"]);
        expect(texts(card, ".tile")).toEqual(["12.00"]);
        expect(all(card, ".mark")).toHaveLength(1);
        expect(all(card, ".tile .sign")).toHaveLength(0);
        await press(card, ".look-pill", 1);
        await press(card, ".look-pill", 3);
        expect(all(card, ".look-pill").map((pill) => pill.getAttribute("aria-pressed"))).toEqual(["true", "true", "false", "true"]);
        expect(texts(card, ".tile")).toEqual(["15.00 Piha", "12.00 Ovi", "7.55 Ovi"]);
        expect(all(card, ".tile .sign").map((sign) => sign.getAttribute("icon"))).toEqual(["mdi:dog-side", "mdi:walk", "mdi:home-account"]);
        expect(all(card, ".mark")).toHaveLength(3);
        await press(card, ".tile", 2);
        expect(texts(card, ".notes .plate")).toEqual(["7.55 Ovi", "Aino lähti"]);
        for (const pill of [0, 1, 3]) await press(card, ".look-pill", pill);
        expect(texts(card, ".stage")).toEqual(["Valitse, mitä näytetään"]);
    });

    it("are the ones set to be shown when the card has no pills, with a legend for several", async () => {
        const hass = house([review(at(12)), review(at(14), "front_door", ["car"])]);
        const card = await show(hass, { hide: ["kinds"], kinds: { car: { shown: true, color: "red" } } });
        expect(all(card, ".look-pill")).toHaveLength(0);
        expect(texts(card, ".tile")).toEqual(["14.00", "12.00"]);
        expect(texts(card, ".key span")).toEqual(["Ihmiset", "Autot", "Ketään ei kotona", "Kamera poissa"]);
        expect(all(card, ".mark")[0]!.getAttribute("style")).toContain("--kind: var(--red-color, red)");
        expect(hass.sent.find(({ type }) => type === "frigate/events/get")!.labels).toEqual(["person", "car", "dog"]);
    });

    it("have no pill when they aren't offered, and stay as they are set", async () => {
        const card = await show(house([review(at(14), "front_door", ["car"])]), { kinds: { car: { shown: true, offered: false } } });
        expect(texts(card, ".look-pill")).toEqual(["Ihmiset", "Omat", "Koirat"]);
        expect(texts(card, ".tile")).toEqual(["14.00"]);
    });

    it("keep what was turned on when another option is changed, and follow a change to themselves", async () => {
        const hass = house([review(at(12))]);
        const card = await show(hass);
        await press(card, ".look-pill", 2);
        const pressed = () => all(card, ".look-pill.on").map((pill) => pill.textContent!.trim());
        const asked = hass.sent.length;
        card.setConfig({ ...CONFIG, title: "Yard" });
        await settle(card);
        expect(pressed()).toEqual(["Ihmiset", "Autot"]);
        card.setConfig({ ...CONFIG, title: "Yard", kinds: { dog: { shown: true } } });
        await settle(card);
        expect(pressed()).toEqual(["Ihmiset", "Koirat"]);
        expect(hass.sent).toHaveLength(asked);
    });
});

describe("the pictures", () => {
    it("lead to the rest from the ninth place, and back", async () => {
        const card = await show(house(Array.from({ length: 12 }, (_, index) => review(at(index + 1)))));
        expect(texts(card, ".tile").slice(-2)).toEqual(["5.00", "+4"]);
        expect(all(card, ".track .mark")).toHaveLength(12);
        await press(card, ".rest");
        expect(texts(card, ".tile")).toEqual(["4.00", "3.00", "2.00", "1.00"]);
        await press(card, ".corner");
        expect(texts(card, ".tile")).toHaveLength(9);
    });

    it("say when someone was seen with nobody home", async () => {
        const card = await show(house([review(at(12))], left));
        expect(all(card, ".tile .alone")).toHaveLength(1);
        await press(card, ".tile");
        expect(texts(card, ".notes .plate")).toEqual(["12.00 Ovi", "Ketään ei kotona"]);
    });

    it("say nothing of an empty home on a camera elsewhere", async () => {
        const cameras = [{ entity: "camera.door", home: false }];
        const card = await show(house([review(at(12)), review(at(7, 55))], left), { cameras });
        expect(texts(card, ".tile")).toEqual(["12.00", "7.55"]);
        expect(all(card, ".alone, .empty")).toHaveLength(0);
    });

    it("are from the camera's own Frigate when two have a camera of the same name", async () => {
        const card = await show(house([review(at(12))], {}, [], [review(at(15))]), { cameras: ["camera.door", "camera.cottage"] });
        expect(texts(card, ".tile")).toEqual(["15.00 Mökki", "12.00 Ovi"]);
        const from = all(card, ".tile img").map((image) => image.getAttribute("src")!.split("/")[3]);
        expect(from).toEqual(["cottage", "home"]);
    });

    describe("never use an address Home Assistant may have forgotten", () => {
        const source = (card: Card) => all(card, ".stage img")[0]?.getAttribute("src");

        it("after the card has been off the page", async () => {
            const card = await show(house([review(at(12))]));
            const before = source(card);
            card.remove();
            document.body.append(card);
            await settle(card);
            expect(source(card)).toBeTruthy();
            expect(source(card)).not.toBe(before);
        });

        it("while the connection is lost, when only the pictures already on the page stay, and after it", async () => {
            const hass = house(Array.from({ length: 12 }, (_, index) => review(at(index + 1))));
            const card = await show(hass);
            const sources = () => all(card, ".stage img").map((image) => image.getAttribute("src"));
            // Both pages have been looked at, so every picture has been given an address.
            await press(card, ".rest");
            expect(sources()).toHaveLength(4);
            await press(card, ".corner");
            const before = sources();
            expect(before).toHaveLength(9);
            vi.spyOn(console, "warn").mockImplementation(() => undefined);
            card.hass = { ...hass, connected: false, callWS: async () => Promise.reject(new Error("offline")) };
            await settle(card);
            all(card, ".tile")[0]!.dispatchEvent(new Event("pointerenter"));
            await settle(card);
            expect(all(card, ".tile.lit")).toHaveLength(1);
            expect(sources()).toEqual(before);
            await vi.advanceTimersByTimeAsync(60_000);
            await settle(card);
            expect(console.warn).toHaveBeenCalled();
            expect(sources()).toEqual(before);
            // The next page's first picture is under the number of the ones left.
            await press(card, ".rest");
            expect(all(card, ".tile")).toHaveLength(4);
            expect(sources()).toEqual([before.at(-1)]);
            card.hass = hass;
            hass.connection.dispatchEvent(new Event("ready"));
            await settle(card);
            expect(sources()).toHaveLength(4);
            expect(sources()).not.toContain(before.at(-1));
        });

        it("a day after it was signed", async () => {
            const hass = house([review(at(12))]);
            const card = await show(hass);
            const answer = hass.callWS;
            hass.callWS = async (message) => (message.type === "auth/sign_path" ? new Promise(() => undefined) : answer(message));
            vi.setSystemTime(NOW.getTime() + 25 * 3600_000);
            await press(card, ".tile");
            expect(source(card)).toBeUndefined();
        });
    });

    it("fall back to the review item's own when the snapshot is gone, from the instance the camera is in", async () => {
        const start = at(12);
        const object = { id: `object-${start}`, label: "person", has_snapshot: true, data: { top_score: 0.8, box: [0.1, 0.1, 0.2, 0.4] } };
        const card = await show(house([review(start)], {}, [object]));
        const source = () => all(card, ".tile img")[0]?.getAttribute("src");
        expect(source()).toContain(`/api/frigate/home/snapshot/object-${start}?`);
        all(card, ".tile img")[0]!.dispatchEvent(new Event("error"));
        await settle(card);
        expect(source()).toContain(`/api/frigate/home/clips/review/thumb-front_door-${start}.webp`);
        all(card, ".tile img")[0]!.dispatchEvent(new Event("error"));
        await settle(card);
        expect(source()).toBeUndefined();
        expect(all(card, ".gone")).toHaveLength(1);
    });
});

describe("the timelines", () => {
    /** Moves a pointer over the timelines, each 240 px wide and the next one 20 px lower, and tells what is enlarged. */
    function pointer(card: Card) {
        all(card, ".track").forEach((track, index) => {
            track.getBoundingClientRect = () => ({ left: 0, top: index * 20, width: 240, height: 14 }) as DOMRect;
        });
        return async (type: string, clientX: number, clientY = 5) => {
            all(card, ".tracks")[0]!.dispatchEvent(new MouseEvent(type, { clientX, clientY }));
            await settle(card);
            return texts(card, ".notes .plate")[0];
        };
    }

    it("enlarge the visit nearest the pointer, and keep it once pressed", async () => {
        const card = await show(house([review(at(6)), review(at(18))]));
        const point = pointer(card);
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

    it("enlarge a visit of the one the pointer is on, or of another when that one has none", async () => {
        const card = await show(house([review(at(6)), review(at(18), "back_yard")]));
        const point = pointer(card);
        expect(await point("pointermove", 70, 5)).toBe("6.00 Ovi");
        expect(await point("pointermove", 70, 28)).toBe("18.00 Piha");
        const door = await show(house([review(at(6))]));
        expect(await pointer(door)("pointermove", 70, 28)).toBe("6.00 Ovi");
    });

    it("stay on the one a press began on, however a finger strays", async () => {
        const card = await show(house([review(at(6)), review(at(18), "back_yard")]));
        const point = pointer(card);
        await point("pointerdown", 70, 5);
        expect(await point("pointermove", 170, 28)).toBe("6.00 Ovi");
        expect(await point("pointerup", 170, 28)).toBe("6.00 Ovi");
        expect(await point("pointermove", 170, 28)).toBe("18.00 Piha");
    });

    it("go from visit to visit with the arrow keys, and back to them all with Escape", async () => {
        const card = await show(house([review(at(6)), review(at(12)), review(at(18))]));
        const key = async (key: string) => {
            all(card, ".tracks")[0]!.dispatchEvent(new KeyboardEvent("keydown", { key }));
            await settle(card);
            return texts(card, ".notes .plate")[0];
        };
        const seen = [];
        for (const name of ["ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowRight", "Escape"]) seen.push(await key(name));
        expect(seen).toEqual(["18.00 Ovi", "12.00 Ovi", "6.00 Ovi", "6.00 Ovi", "12.00 Ovi", undefined]);
        await key("ArrowLeft");
        expect(all(card, ".tracks")[0]!.getAttribute("aria-label")).toBe("Päivän aikajanat, Ihmiset, Ovi, 18.00");
    });

    it("are one for the cameras that share it, and hatched where a camera is no longer Frigate's", async () => {
        const cameras = [{ entity: "camera.door", timeline: "Talo" }, { entity: "camera.yard", timeline: "Talo" }, "camera.gone"];
        const card = await show(house([review(at(6)), review(at(18), "back_yard")]), { cameras });
        expect(texts(card, ".name")).toEqual(["Talo", "camera.gone"]);
        expect(all(card, ".track").map((track) => track.querySelectorAll(".mark").length)).toEqual([2, 0]);
        expect(all(card, ".track").map((track) => track.querySelectorAll(".down").length)).toEqual([0, 1]);
    });
});

describe("the days", () => {
    it("are stepped back one at a time, no further than the card has", async () => {
        const card = await show(house([review(at(12)), review(at(9, 0, 19))]), { days: 3 });
        const day = () => texts(card, ".date")[0];
        expect(day()).toBe("Tänään");
        await press(card, ".stepper .round");
        expect([day(), ...texts(card, ".tile")]).toEqual(["Eilen", "9.00"]);
        await press(card, ".stepper .round");
        expect([day(), ...texts(card, ".look-message")]).toEqual(["ma 18.5.", "Ei havaintoja"]);
        expect((all(card, ".stepper .round")[0] as HTMLButtonElement).disabled).toBe(true);
    });

    it("are back at today once they can't be chosen", async () => {
        const card = await show(house([review(at(12)), review(at(9, 0, 19))]));
        await press(card, ".stepper .round");
        card.setConfig({ ...CONFIG, hide: ["days"] });
        await settle(card);
        expect(all(card, ".stepper")).toHaveLength(0);
        expect(texts(card, ".tile")).toEqual(["12.00"]);
    });

    it("move on at midnight, a past one too", async () => {
        const card = await show(house([review(at(12)), review(at(9, 0, 19))]));
        await press(card, ".stepper .round");
        expect(texts(card, ".tile")).toEqual(["9.00"]);
        await vi.advanceTimersByTimeAsync(2 * 3600_000 + 60_000);
        await settle(card);
        expect(texts(card, ".tile")).toEqual(["12.00"]);
    });

    it("have the visits that began on them, and not one that went on over midnight", async () => {
        const card = await show(house([review(at(12)), { ...review(at(23, 58, 19)), end_time: at(0, 3) }]));
        expect(texts(card, ".tile")).toEqual(["12.00"]);
        await press(card, ".stepper .round");
        expect(texts(card, ".tile")).toEqual(["23.58"]);
    });

    it("aren't mixed up when an answer comes after another day has been picked", async () => {
        const hass = house([review(at(12)), review(at(9, 0, 19))]);
        const answer = hass.callWS;
        let late: (() => void) | undefined;
        hass.callWS = async (message) =>
            message.type === "frigate/reviews/get" && !late
                ? new Promise((resolve) => (late = () => resolve(answer(message))))
                : answer(message);
        const card = await show(hass);
        await press(card, ".stepper .round");
        expect(texts(card, ".tile")).toEqual(["9.00"]);
        late!();
        await settle(card);
        expect(texts(card, ".tile")).toEqual(["9.00"]);
    });

    it("don't show yesterday as today when the first answer after midnight fails", async () => {
        const hass = house([review(at(12))]);
        const card = await show(hass);
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
        hass.callWS = async () => Promise.reject(new Error("offline"));
        await vi.advanceTimersByTimeAsync(2 * 3600_000 + 60_000);
        await settle(card);
        expect(all(card, ".tile")).toHaveLength(0);
        expect(texts(card, ".look-message-words")).toEqual(["Tiedot eivät ole juuri nyt saatavilla"]);
    });

    it("ask for today again each minute, and keep what they have when that fails", async () => {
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
});

describe("the card", () => {
    it("says what keeps it from showing anything", async () => {
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
        const said = async (hass: unknown, config = {}) => {
            const card = await show(hass, config);
            expect(texts(card, ".look-header")).toEqual(["Kamerat"]);
            expect(all(card, ".look-pills, .timelines")).toHaveLength(0);
            return texts(card, ".look-message-words");
        };
        expect(await said(house([]), { cameras: [] })).toEqual(["Lisää kamerat kortin asetuksista"]);
        expect(await said(house([]), { cameras: ["camera.generic"] })).toEqual(["Valitut kamerat eivät ole Frigate-integraatiosta"]);
        expect(await said({ ...house([]), callWS: async () => Promise.reject(new Error("offline")) })).toEqual([
            "Tiedot eivät ole juuri nyt saatavilla",
        ]);
    });

    it("has a way back from an earlier day that can't be had", async () => {
        const hass = house([review(at(12))]);
        const card = await show(hass);
        const answer = hass.callWS;
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
        hass.callWS = async () => Promise.reject(new Error("offline"));
        await press(card, ".stepper .round");
        expect(texts(card, ".look-message-words")).toEqual(["Tiedot eivät ole juuri nyt saatavilla"]);
        hass.callWS = answer;
        await press(card, ".stepper .round", 1);
        expect(texts(card, ".tile")).toEqual(["12.00"]);
    });

    it("waits for the entity registry when it comes after the card, or comes in parts", async () => {
        const hass = house([review(at(12))]);
        const card = await show({ ...hass, entities: undefined });
        expect([...texts(card, ".stage"), ...texts(card, ".tile")]).toEqual([""]);
        card.hass = { ...hass, entities: {} };
        await settle(card);
        card.hass = hass;
        await settle(card);
        expect(texts(card, ".tile")).toEqual(["12.00"]);
    });

    it("leaves out the parts hidden, and the header with the last thing in it", async () => {
        const card = await show(house([review(at(12))]), { hide: ["days", "kinds", "timelines"], title: " ", icon: "" });
        expect(all(card, ".look-header, .look-pills, .timelines")).toHaveLength(0);
        expect(all(card, ".tile")).toHaveLength(1);
    });

    it("refuses an option it can't use by its name, and fixes its rows", () => {
        const card = document.createElement("camera-day-card") as Card;
        expect(() => card.setConfig({ ...CONFIG, picture_rows: 1 })).toThrow("picture_rows");
        card.setConfig({ ...CONFIG, picture_rows: 6 });
        const { rows, min_rows, max_rows } = card.getGridOptions();
        expect([rows, min_rows, max_rows]).toEqual([9, 9, 9]);
    });

    it("starts from Frigate's cameras in the card picker", () => {
        const hass = house([]);
        (hass.states as Record<string, unknown>)["camera.other"] = { entity_id: "camera.other", state: "idle", attributes: {} };
        expect(stubConfig(hass as unknown as HomeAssistant)).toEqual({
            cameras: [{ entity: "camera.cottage" }, { entity: "camera.door" }, { entity: "camera.yard" }],
        });
        expect(stubConfig()).toEqual({ cameras: [] });
    });
});
