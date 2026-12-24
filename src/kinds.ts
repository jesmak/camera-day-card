/**
 * The kinds of sighting a card can show: what Frigate tracks and listens for on its cameras, and the household's own
 * moves. They are found from the Frigate integration's entities, as it makes one occupancy sensor for each camera and
 * object, and one sound sensor for each camera and sound, whose unique IDs end in Frigate's own label.
 */
import type { HomeAssistant } from "./hass";
import { translate } from "./localize/localize";
import type { CameraConfig, KindConfig } from "./types";

export const PERSON = "person";
/** The people seen as someone of the household came or left, told apart by the card and not by Frigate. */
export const OWN = "own";

export interface Kind {
    /** Frigate's label, or `own`. */
    label: string;
    icon: string;
    /** A colour for a stylesheet. */
    color: string;
    shown: boolean;
    offered: boolean;
    alertsOnly: boolean;
}

/** A label found on a camera, and the entity that told of it. */
interface FoundLabel {
    label: string;
    sound: boolean;
    entity: string;
}

/** A camera as Frigate knows it. */
export interface Source {
    entity: string;
    /** Frigate's own name for the camera. */
    camera: string;
    /** The Frigate integration's instance the camera is from. */
    instance: string;
    labels: FoundLabel[];
}

/** The icon and the theme colour of the labels people track most, in the order their pills are in. */
const LOOKS: Record<string, [icon: string, color: string]> = {
    person: ["mdi:walk", "primary-text"],
    own: ["mdi:home-account", "blue-grey"],
    baby: ["mdi:baby-face-outline", "pink"],
    car: ["mdi:car", "purple"],
    truck: ["mdi:truck", "purple"],
    garbage_truck: ["mdi:truck", "brown"],
    bus: ["mdi:bus", "indigo"],
    school_bus: ["mdi:bus-school", "indigo"],
    motorcycle: ["mdi:motorbike", "deep-purple"],
    bicycle: ["mdi:bicycle", "cyan"],
    boat: ["mdi:sail-boat", "cyan"],
    dog: ["mdi:dog-side", "green"],
    cat: ["mdi:cat", "teal"],
    bird: ["mdi:bird", "light-green"],
    horse: ["mdi:horse", "brown"],
    cow: ["mdi:cow", "brown"],
    sheep: ["mdi:sheep", "brown"],
    goat: ["mdi:paw", "brown"],
    deer: ["mdi:paw", "brown"],
    bear: ["mdi:paw", "red"],
    fox: ["mdi:paw", "deep-orange"],
    raccoon: ["mdi:paw", "grey"],
    rabbit: ["mdi:rabbit", "grey"],
    squirrel: ["mdi:paw", "deep-orange"],
    package: ["mdi:package-variant-closed", "brown"],
    robot_lawnmower: ["mdi:robot-mower", "lime"],
    bark: ["mdi:volume-high", "orange"],
    speech: ["mdi:account-voice", "pink"],
    yell: ["mdi:bullhorn", "red"],
    crying: ["mdi:emoticon-cry-outline", "pink"],
    fire_alarm: ["mdi:fire-alert", "red"],
    smoke_detector: ["mdi:fire-alert", "red"],
    car_alarm: ["mdi:alarm-light", "red"],
    siren: ["mdi:alarm-light", "red"],
    glass: ["mdi:glass-fragile", "cyan"],
    doorbell: ["mdi:doorbell", "amber"],
    knock: ["mdi:door", "amber"],
};
const OTHER_OBJECT: [string, string] = ["mdi:shape-outline", "grey"];
const OTHER_SOUND: [string, string] = ["mdi:volume-high", "deep-orange"];

/** What Frigate makes alerts of unless told otherwise. Its other sightings are all detections, so those count too. */
const ALERTS = [PERSON, OWN, "car"];

/** The theme's colour of that name, or the colour itself. */
export function cssColor(color: string): string {
    return /^[a-z-]+$/.test(color) ? `var(--${color}-color, ${color})` : color;
}

/** A kind as it is without any settings, its colour by the name the settings have it by. */
export function defaultsOf(label: string, sound: boolean, first: boolean): Required<KindConfig> {
    const [icon, color] = LOOKS[label] ?? (sound ? OTHER_SOUND : OTHER_OBJECT);
    return { icon, color, shown: first, offered: true, alerts_only: ALERTS.includes(label) };
}

/** A label in the order the kinds are drawn in: people, the household, the other objects and then the sounds. */
export interface OrderedLabel {
    label: string;
    sound: boolean;
}

/**
 * The labels of all the cameras, each once. An object and a sound of the same name are one. A sensor that is only
 * restored tells of a label Frigate no longer has, as the integration leaves it in the registry, unless every one is,
 * when it is the integration that hasn't started.
 */
export function labelsOf(sources: Iterable<Source>, states: HomeAssistant["states"], household: boolean): OrderedLabel[] {
    const all = [...sources].flatMap((source) => source.labels);
    const live = all.filter(({ entity }) => states[entity] && !states[entity]!.attributes.restored);
    const found = new Map<string, boolean>();
    for (const { label, sound } of live.length ? live : all) found.set(label, (found.get(label) ?? true) && sound);
    // Frigate looks for people when it isn't told what to look for.
    if (!found.size) found.set(PERSON, false);
    if (household && found.has(PERSON)) found.set(OWN, false);
    const order = Object.keys(LOOKS);
    const place = (label: string) => (order.includes(label) ? order.indexOf(label) : order.length);
    return [...found]
        .map(([label, sound]) => ({ label, sound }))
        .sort((a, b) => Number(a.sound) - Number(b.sound) || place(a.label) - place(b.label) || a.label.localeCompare(b.label));
}

/** A kind's settings with its defaults in place of what is left out or empty. The household's sightings count as people's do. */
export function settingsOf(
    { label, sound }: OrderedLabel,
    index: number,
    settings: Record<string, KindConfig | null> | null = {},
): Required<KindConfig> {
    const given = (of: string) =>
        Object.fromEntries(Object.entries(settings?.[of] ?? {}).filter(([, value]) => value != null && value !== ""));
    const all: Required<KindConfig> = { ...defaultsOf(label, sound, index === 0), ...given(label) };
    return label === OWN ? { ...all, alerts_only: (given(PERSON) as KindConfig).alerts_only ?? true } : all;
}

export function kindsOf(labels: OrderedLabel[], settings?: Record<string, KindConfig | null> | null): Kind[] {
    return labels.map((label, index) => {
        const { icon, color, shown, offered, alerts_only } = settingsOf(label, index, settings);
        return { label: label.label, icon, color: cssColor(color), shown, offered, alertsOnly: alerts_only };
    });
}

/** A kind's name in the viewer's language, or Frigate's label tidied up when it is one the card has no name for. */
export function kindName(language: string, label: string): string {
    const key = `kinds.${label}`;
    const name = translate(language, key);
    if (name !== key) return name;
    const words = label.replace(/_/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
}

/** `<entry>:<kind of entity>:<the rest>`, as the Frigate integration makes its unique IDs. */
function uniqueId(id: string): { entry: string; type: string; rest: string } {
    const [entry = "", type = "", ...rest] = id.split(":");
    return { entry, type, rest: rest.join(":") };
}

const LABEL_SENSORS = ["occupancy_sensor", "audio_sensor"];

/**
 * What Frigate calls the cameras, and what it looks and listens for on each. A camera that isn't Frigate's, or isn't in
 * the registry, is left out. The names come from the unique IDs, as a camera that is down has no attributes. Only the
 * instance is in the attributes alone, so it is read from any camera of the same Frigate.
 */
export async function findSources(hass: HomeAssistant, cameras: CameraConfig[]): Promise<Map<string, Source>> {
    const registry = Object.values(hass.entities ?? {}).filter((entity) => entity?.platform === "frigate");
    const devices = new Set(cameras.map(({ entity }) => hass.entities?.[entity]?.device_id).filter(Boolean));
    const ids = registry
        .filter(
            (entity) =>
                entity!.entity_id.startsWith("camera.") ||
                (entity!.entity_id.startsWith("binary_sensor.") && devices.has(entity!.device_id ?? undefined)),
        )
        .map((entity) => entity!.entity_id);
    if (!cameras.some(({ entity }) => ids.includes(entity))) return new Map();
    const entries = await hass.callWS<Record<string, { unique_id: string } | null>>({
        type: "config/entity_registry/get_entries",
        entity_ids: ids,
    });
    const known = ids.flatMap((entity) => (entries[entity] ? [{ entity, ...uniqueId(entries[entity].unique_id) }] : []));
    const instances = new Map<string, string>();
    for (const { entity, entry } of known) {
        const instance = hass.states[entity]?.attributes.client_id;
        if (typeof instance === "string") instances.set(entry, instance);
    }
    const sources = new Map<string, Source>();
    for (const { entity } of cameras) {
        const camera = known.find((candidate) => candidate.entity === entity && candidate.type === "camera");
        if (!camera) continue;
        const labels = known
            .filter(({ entry, type, rest }) => entry === camera.entry && LABEL_SENSORS.includes(type) && rest.startsWith(`${camera.rest}_`))
            // Of the same device too, as a camera's name can begin with another's
            .filter((sensor) => hass.entities?.[sensor.entity]?.device_id === hass.entities?.[entity]?.device_id)
            .map(({ entity: sensor, type, rest }) => ({
                label: rest.slice(camera.rest.length + 1),
                sound: type === "audio_sensor",
                entity: sensor,
            }))
            .filter(({ label }) => label !== "all");
        sources.set(entity, { entity, camera: camera.rest, instance: instances.get(camera.entry) ?? "frigate", labels });
    }
    return sources;
}
