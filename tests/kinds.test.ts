import { describe, expect, it } from "vitest";
import type { HassEntity, HomeAssistant } from "../src/hass";
import { cssColor, findSources, kindName, kindsOf, labelsOf } from "../src/kinds";
import type { Source } from "../src/kinds";

/** A registry of entities by their unique IDs, each on the device named, as Home Assistant hands them to a card. */
function registry(entries: Record<string, [uniqueId: string, device: string, attributes?: Record<string, unknown>]>, platform = "frigate") {
    const asked: unknown[] = [];
    const hass = {
        states: Object.fromEntries(
            Object.entries(entries).map(([entity_id, [, , attributes = {}]]) => [entity_id, { entity_id, state: "off", attributes }]),
        ),
        entities: Object.fromEntries(
            Object.entries(entries).map(([entity_id, [, device_id]]) => [entity_id, { entity_id, device_id, platform }]),
        ),
        callWS: async (message: { entity_ids: string[] }) => {
            asked.push(message);
            return Object.fromEntries(message.entity_ids.map((id) => [id, { unique_id: entries[id]![0] }]));
        },
    };
    return { hass: hass as unknown as HomeAssistant, asked };
}

const DOOR = {
    "camera.door": ["e1:camera:door", "door"],
    "camera.yard": ["e1:camera:yard", "yard", { client_id: "cabin", camera_name: "yard" }],
    "binary_sensor.door_all": ["e1:occupancy_sensor:door_all", "door"],
    "binary_sensor.door_person": ["e1:occupancy_sensor:door_person", "door"],
    "binary_sensor.door_mower": ["e1:occupancy_sensor:door_robot_lawnmower", "door"],
    "binary_sensor.door_bark": ["e1:audio_sensor:door_bark", "door"],
    "binary_sensor.door_motion": ["e1:motion_sensor:door", "door"],
    "binary_sensor.yard_car": ["e1:occupancy_sensor:yard_car", "yard"],
} satisfies Parameters<typeof registry>[0];

describe("the kinds of a camera", () => {
    it("are what Frigate has a sensor for on it, sounds too", async () => {
        const { hass } = registry(DOOR);
        const { labels } = (await findSources(hass, [{ entity: "camera.door" }])).get("camera.door")!;
        expect(labels.map(({ label, sound }) => [label, sound])).toEqual([
            ["person", false],
            ["robot_lawnmower", false],
            ["bark", true],
        ]);
    });

    it("are found while the camera is down, its instance from another camera of the same Frigate", async () => {
        const { hass } = registry(DOOR);
        const source = (await findSources(hass, [{ entity: "camera.door" }])).get("camera.door")!;
        expect([source.camera, source.instance]).toEqual(["door", "cabin"]);
    });

    it("are not another camera's whose name begins the same", async () => {
        const { hass } = registry({
            "camera.door": ["e1:camera:door", "door"],
            "camera.door_side": ["e1:camera:door_side", "side"],
            "binary_sensor.side_cat": ["e1:occupancy_sensor:door_side_cat", "side"],
            "binary_sensor.door_dog": ["e1:occupancy_sensor:door_dog", "door"],
        });
        const sources = await findSources(hass, [{ entity: "camera.door" }, { entity: "camera.door_side" }]);
        expect([...sources.values()].map(({ labels }) => labels.map(({ label }) => label))).toEqual([["dog"], ["cat"]]);
    });

    it("are none for a camera that isn't Frigate's, and nothing is asked then", async () => {
        const { hass, asked } = registry(DOOR, "generic");
        expect((await findSources(hass, [{ entity: "camera.door" }])).size).toBe(0);
        expect(asked).toEqual([]);
    });
});

describe("the labels", () => {
    const source = (...labels: string[]): Source => ({
        entity: "camera.door",
        camera: "door",
        instance: "frigate",
        labels: labels.map((label) => ({ label, sound: label === "bark", entity: `binary_sensor.${label}` })),
    });
    const state = (id: string, restored: boolean): [string, HassEntity] => [id, { entity_id: id, state: "off", attributes: { restored } }];
    const states = (restored: string[], ...live: string[]) =>
        Object.fromEntries([
            ...restored.map((label) => state(`binary_sensor.${label}`, true)),
            ...live.map((label) => state(`binary_sensor.${label}`, false)),
        ]);
    const names = (...args: Parameters<typeof labelsOf>) => labelsOf(...args).map(({ label }) => label);

    it("are people, the household, the other objects and the sounds, each once", () => {
        const all = states([], "bark", "zebra", "dog", "car", "person");
        expect(names([source("bark", "zebra", "dog", "person"), source("car", "person")], all, true)).toEqual([
            "person",
            "own",
            "car",
            "dog",
            "zebra",
            "bark",
        ]);
        expect(names([source("person")], states([], "person"), false)).toEqual(["person"]);
        expect(names([source("dog")], states([], "dog"), true)).toEqual(["dog"]);
    });

    it("leave out what Frigate no longer tracks, but not everything while the integration is starting", () => {
        expect(names([source("person", "bus")], states(["bus"], "person"), false)).toEqual(["person"]);
        expect(names([source("person", "bus")], states(["bus", "person"]), false)).toEqual(["person", "bus"]);
    });

    it("start with the first one on, and take the settings given", () => {
        const labels = labelsOf([source("person", "car", "zebra")], states([], "person", "car", "zebra"), true);
        const kinds = kindsOf(labels, { car: { shown: true, color: "#123456", icon: "" }, person: { alerts_only: false }, own: null });
        expect(kinds.map(({ label, shown, alertsOnly }) => [label, shown, alertsOnly])).toEqual([
            ["person", true, false],
            ["own", false, false],
            ["car", true, true],
            ["zebra", false, false],
        ]);
        expect([kinds[2]!.icon, kinds[2]!.color, kinds[0]!.color]).toEqual([
            "mdi:car",
            "#123456",
            "var(--primary-text-color, primary-text)",
        ]);
    });

    it("have a name even when the card doesn't know them", () => {
        expect([kindName("fi", "car"), kindName("en", "own"), kindName("fi", "golf_cart")]).toEqual(["Autot", "Household", "Golf cart"]);
        expect(cssColor("deep-purple")).toBe("var(--deep-purple-color, deep-purple)");
    });
});
