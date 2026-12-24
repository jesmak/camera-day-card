import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/editor";
import type { CameraDayCardConfig } from "../src/types";

type Form = HTMLElement & { data: Record<string, unknown>; schema: { name: string }[] };
type Editor = HTMLElement & { setConfig(config: CameraDayCardConfig): void; hass: unknown; updateComplete: Promise<boolean> };

const REGISTRY: Record<string, string> = {
    "camera.door": "e1:camera:door",
    "binary_sensor.door_person": "e1:occupancy_sensor:door_person",
    "binary_sensor.door_car": "e1:occupancy_sensor:door_car",
    "binary_sensor.door_bark": "e1:audio_sensor:door_bark",
};
const HASS = {
    language: "en",
    states: Object.fromEntries(Object.keys(REGISTRY).map((id) => [id, { entity_id: id, state: "on", attributes: { friendly_name: id } }])),
    entities: Object.fromEntries(Object.keys(REGISTRY).map((id) => [id, { entity_id: id, device_id: "door", platform: "frigate" }])),
    callWS: async ({ entity_ids }: { entity_ids: string[] }) =>
        Object.fromEntries(entity_ids.map((id) => [id, { unique_id: REGISTRY[id] }])),
};
const CONFIG: CameraDayCardConfig = { type: "custom:camera-day-card", cameras: ["camera.door"] };

async function settle(editor: Editor): Promise<void> {
    for (let round = 0; round < 5; round++) {
        await new Promise((resolve) => setTimeout(resolve));
        await editor.updateComplete;
    }
}

/** The editor, and the last configuration it told Home Assistant of. */
async function open(config: Partial<CameraDayCardConfig> = {}, hass: unknown = HASS) {
    const editor = document.createElement("camera-day-card-editor") as Editor;
    const told: { config?: CameraDayCardConfig } = {};
    editor.addEventListener("config-changed", (event) => (told.config = (event as CustomEvent).detail.config));
    editor.setConfig({ ...CONFIG, ...config });
    editor.hass = hass;
    document.body.append(editor);
    await settle(editor);
    const all = <T extends HTMLElement>(selector: string) => [...editor.shadowRoot!.querySelectorAll<T>(selector)];
    const form = (field: string) => all<Form>("ha-form").find(({ schema }) => schema.some(({ name }) => name === field))!;
    const fill = async (field: string, value: Record<string, unknown>) => {
        const { data } = form(field);
        form(field).dispatchEvent(new CustomEvent("value-changed", { detail: { value: { ...data, ...value } } }));
        await settle(editor);
        return told.config;
    };
    /** Leaves the field, which tells Home Assistant at once of what was typed. */
    const leave = async (field: string) => {
        form(field).dispatchEvent(new Event("focusout", { bubbles: true, composed: true }));
        await settle(editor);
        return told.config;
    };
    const press = async (selector: string, index = 0) => {
        all(selector)[index]!.click();
        await settle(editor);
        return told.config;
    };
    return { editor, all, form, fill, leave, press, fields: (field: string) => form(field)?.schema.map(({ name }) => name) };
}

afterEach(() => {
    document.body.innerHTML = "";
});

describe("the editor", () => {
    it("lists the types Frigate has for the cameras, and writes only what differs from a type's defaults", async () => {
        const { all, press, fill, fields } = await open();
        const kinds = () => all(".editor-list")[1]!;
        expect([...kinds().querySelectorAll("b")].map((name) => name.textContent)).toEqual(["People", "Cars", "Barking"]);
        expect((await press(".look-switch", 1))!.kinds).toEqual({ car: { shown: true } });
        (kinds().querySelectorAll(".editor-pick")[1] as HTMLElement).click();
        await new Promise((resolve) => setTimeout(resolve));
        expect(fields("color")).toEqual(["icon", "color", "offered", "alerts_only"]);
        expect((await fill("color", { color: "red", icon: undefined }))!.kinds).toEqual({ car: { shown: true, color: "red" } });
        expect((await fill("color", { color: undefined }))!.kinds).toEqual({ car: { shown: true } });
        expect(await press(".look-switch", 1)).toEqual(CONFIG);
    });

    it("hides the parts not ticked, and the settings that then do nothing", async () => {
        const { fill, fields } = await open({ people: ["person.a"], days: 5 });
        expect(fields("shown")).toEqual(["shown", "days", "picture_rows"]);
        const config = await fill("shown", { shown: ["kinds"] });
        expect([config!.hide, config!.days]).toEqual([["days", "timelines"], 5]);
        expect(fields("shown")).toEqual(["shown", "picture_rows"]);
    });

    it("keeps a number typed past its limits within them", async () => {
        const { form, fill, leave } = await open();
        await fill("days", { days: 400 });
        expect((await leave("days"))!.days).toBe(90);
        expect(form("days").data.days).toBe(90);
    });

    it.each(["days", "picture_rows"])("leaves the emptied box of %s empty until it is left", async (name) => {
        const { form, fill, leave } = await open({ [name]: 5 });
        await fill(name, { [name]: undefined });
        expect(form(name).data[name]).toBeUndefined();
        await fill(name, { [name]: 8 });
        expect((await leave(name)) as unknown as Record<string, unknown>).toMatchObject({ [name]: 8 });
        await fill(name, { [name]: undefined });
        expect(Object.keys((await leave(name))!)).not.toContain(name);
        expect(form(name).data[name]).toBe(name === "days" ? 10 : 4);
    });

    it("adds a camera, sets it and takes it out", async () => {
        const { press, fill, fields } = await open({ people: ["person.a"] });
        expect((await press(".editor-add"))!.cameras).toEqual(
            ["camera.door", { entity: "" }].map((c) => (typeof c === "string" ? { entity: c } : c)),
        );
        expect(fields("entity")).toEqual(["entity", "name", "timeline", "home"]);
        const config = await fill("entity", { entity: "camera.shed", name: "", home: false });
        expect(config!.cameras![1]).toEqual({ entity: "camera.shed", home: false });
        expect((await press(".editor-act", 5))!.cameras).toEqual([{ entity: "camera.door" }]);
    });

    it("has the header's defaults in the form and not in the configuration", async () => {
        const { form, fill } = await open();
        expect(form("icon").data.icon).toBe("mdi:cctv");
        expect((await fill("icon", { icon: undefined }))!.icon).toBe("");
        expect((await fill("icon", { icon: "mdi:cctv" }))!.icon).toBeUndefined();
    });

    it("keeps a title hidden in YAML when only the icon is changed, and has the default back once it is typed over", async () => {
        const { fill, leave } = await open({ title: "" });
        expect((await fill("icon", { icon: "mdi:eye" }))!.title).toBe("");
        await fill("title", { title: "Yard" });
        await fill("title", { title: undefined });
        expect(Object.keys((await leave("title"))!)).not.toContain("title");
    });

    it("writes only what it shows of the household's type, whose alerts are the people's", async () => {
        const { all, fill, fields } = await open({ people: ["person.a"], kinds: { person: { alerts_only: false } } });
        (all(".editor-list")[1]!.querySelectorAll(".editor-pick")[1] as HTMLElement).click();
        await new Promise((resolve) => setTimeout(resolve));
        expect(fields("color")).toEqual(["icon", "color", "offered"]);
        expect((await fill("color", { color: "red" }))!.kinds).toEqual({ person: { alerts_only: false }, own: { color: "red" } });
    });

    it("looks for the types again when the entity registry changes, and not with every state, after a failure too", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
        const ask = vi.fn(async (): Promise<unknown> => Promise.reject(new Error("offline")));
        const { editor, all } = await open({}, { ...HASS, callWS: ask });
        for (let change = 0; change < 3; change++) {
            editor.hass = { ...HASS, callWS: ask };
            await settle(editor);
        }
        expect([ask.mock.calls.length, warn.mock.calls.length]).toEqual([1, 1]);
        editor.hass = { ...HASS, entities: { ...HASS.entities } };
        await settle(editor);
        expect(all(".editor-list")[1]!.querySelectorAll("b")).toHaveLength(3);
        warn.mockRestore();
    });
});
