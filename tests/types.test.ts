import { describe, expect, it } from "vitest";
import { Viewer } from "../src/format";
import type { HomeAssistant } from "../src/hass";
import { PARTS, camerasOf, sizeOf, timelinesOf, wrongOption } from "../src/types";
import type { CameraDayCardConfig, Part } from "../src/types";

const card = (config: Partial<CameraDayCardConfig> = {}): CameraDayCardConfig => ({
    type: "custom:camera-day-card",
    cameras: ["camera.door", { entity: "camera.yard" }, { entity: "camera.shed" }],
    ...config,
});

describe("the timelines", () => {
    it("are shared by the cameras that name the same one, at the first one's place", () => {
        const cameras = camerasOf({
            cameras: [
                { entity: "camera.terrace", timeline: "Cottage" },
                "camera.door",
                { entity: "" },
                { entity: "camera.shed", timeline: " Cottage " },
                { entity: "camera.yard", timeline: "" },
            ],
        });
        expect(timelinesOf(cameras).map(({ name, cameras }) => [name, cameras.map(({ entity }) => entity)])).toEqual([
            ["Cottage", ["camera.terrace", "camera.shed"]],
            ["", ["camera.door"]],
            ["", ["camera.yard"]],
        ]);
    });
});

describe("the height", () => {
    const rows = (config: Partial<CameraDayCardConfig>) => sizeOf(card(config)).rows;

    it("has the rows asked for the pictures, and what the other parts need", () => {
        expect(rows({})).toBe(7);
        expect(rows({ hide: ["timelines"] })).toBe(6);
        expect(rows({ hide: [...PARTS] })).toBe(5);
        expect(rows({ hide: ["days", "timelines"] })).toBe(6);
        expect(rows({ hide: ["days", "timelines"], title: " ", icon: "" })).toBe(5);
        expect(rows({ picture_rows: 10 })).toBe(13);
        expect(sizeOf(card()).height).toBe(7 * 64 - 8);
    });

    it("leaves the pictures within half a row of what was asked, whatever is hidden", () => {
        for (let bits = 0; bits < 8; bits++) {
            for (const picture_rows of [2, 4, 10]) {
                for (const cameras of [1, 3, 8]) {
                    const hide = PARTS.filter((_, index) => bits & (1 << index)) as Part[];
                    const timelines = hide.includes("timelines") ? 0 : cameras * 17 + 39;
                    const parts = 32 + 40 + (hide.includes("kinds") ? 0 : 34) + timelines;
                    const { height } = sizeOf(
                        card({ hide, picture_rows, cameras: Array.from({ length: cameras }, (_, i) => `camera.c${i}`) }),
                    );
                    expect(Math.abs(height - parts - (picture_rows * 64 - 8))).toBeLessThanOrEqual(32);
                }
            }
        }
    });
});

describe("the options", () => {
    it("are refused by name when the card can't use them", () => {
        const wrong = (config: Record<string, unknown>) => wrongOption(card(config));
        expect(wrong({ title: 5, days: null, kinds: { car: null } })).toBeUndefined();
        expect(wrong({ cameras: "camera.door" })).toBe("cameras");
        expect(wrong({ cameras: [5] })).toBe("cameras");
        expect(wrong({ cameras: [{ name: "Door" }] })).toBe("cameras.entity");
        expect(wrong({ cameras: ["camera.door", { entity: "camera.yard", timeline: 2 }] })).toBe("cameras.timeline");
        expect(wrong({ cameras: [{ entity: "camera.yard", home: "false" }] })).toBe("cameras.home");
        expect(wrong({ cameras: [{ entity: "camera.yard", name: null, home: false }] })).toBeUndefined();
        expect(wrong({ hide: ["pictures"] })).toBe("hide");
        expect(wrong({ picture_rows: 1 })).toBe("picture_rows");
        expect(wrong({ days: 2.5 })).toBe("days");
        expect(wrong({ kinds: ["car"] })).toBe("kinds");
        expect(wrong({ kinds: { person: null, car: { shown: "no" } } })).toBe("kinds.shown");
        expect(wrong({ kinds: { car: { color: 5 } } })).toBe("kinds.color");
    });
});

describe("the viewer's clock and days", () => {
    const viewer = (language: string, time_format: "12" | "24" | "language" = "language", time_zone = "Europe/Helsinki") =>
        new Viewer(language, { locale: { time_zone: "server", time_format }, config: { time_zone } } as HomeAssistant);
    const afternoon = Date.UTC(2026, 4, 18, 11, 5) / 1000;

    it("are written as the viewer's language and settings have them", () => {
        expect([viewer("fi").clock(afternoon), viewer("fi").date(afternoon), viewer("fi").hour(24)]).toEqual(["14.05", "ma 18.5.", "24"]);
        expect(viewer("en").clock(afternoon).replace(/\s/g, " ")).toBe("2:05 PM");
        expect([viewer("en", "24").clock(afternoon), viewer("en").hour(24).replace(/\s/g, " ")]).toEqual(["14:05", "12 AM"]);
    });

    it("are as long as they are when the clocks change", () => {
        const hours = (now: number, back = 0) => {
            const { start, end } = viewer("fi").day(now / 1000, back);
            return (end - start) / 3600;
        };
        expect(hours(Date.UTC(2026, 2, 29, 12))).toBe(23);
        expect(hours(Date.UTC(2026, 9, 26, 12), 1)).toBe(25);
        expect(hours(Date.UTC(2026, 9, 26, 12))).toBe(24);
    });

    it("start when the clocks have changed where they change at midnight", () => {
        const santiago = viewer("en", "24", "America/Santiago");
        const noon = Date.UTC(2026, 8, 6, 15) / 1000;
        const { start, end } = santiago.day(noon, 0);
        expect([santiago.clock(start), (end - start) / 3600]).toEqual(["01:00", 23]);
        expect(santiago.day(noon, 1)).toEqual({ start: start - 24 * 3600, end: start });
    });
});
