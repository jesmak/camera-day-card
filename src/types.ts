/** The card's options, their defaults and the size they give the card. */
import type { LovelaceCardConfig } from "./hass";

/** The parts that can be hidden, in the order the editor lists them. */
export const PARTS = ["days", "kinds", "timelines"] as const;
export type Part = (typeof PARTS)[number];

export interface CameraConfig {
    /** The camera's entity, from the Frigate integration. */
    entity: string;
    /** The name on its pictures, in place of the entity's. */
    name?: string;
    /** The timeline it is on. Cameras with the same one share it, and a camera without has its own. */
    timeline?: string;
    /** false for a place other than home, where the household's moves at home mean nothing. */
    home?: boolean;
}

/** How a kind of sighting is drawn and chosen. What is left out is the kind's own default. */
export interface KindConfig {
    icon?: string;
    color?: string;
    /** Whether it is shown when the card opens, or always on a card without the pills. */
    shown?: boolean;
    /** false for a kind that has no pill. */
    offered?: boolean;
    /** Whether only Frigate's alerts count, not its detections. */
    alerts_only?: boolean;
}

export interface CameraDayCardConfig extends LovelaceCardConfig {
    title?: string;
    icon?: string;
    cameras?: Array<string | CameraConfig>;
    /** Whose moves count as the household's own. */
    people?: string[];
    hide?: Part[];
    /** The pictures' height, in rows of a sections view. */
    picture_rows?: number;
    /** How many days can be looked at, today included. */
    days?: number;
    /** By Frigate's label, or `own` for the household. */
    kinds?: Record<string, KindConfig | null>;
}

export const DEFAULT_ICON = "mdi:cctv";

/** Home Assistant's recorder keeps ten days unless told otherwise, and tells who was home and which camera was down. */
export const DAYS = { least: 1, usual: 10, most: 90 };
export const PICTURE_ROWS = { least: 2, usual: 4, most: 10 };

/** The cameras chosen, without the empty one an editor has just added. */
export function camerasOf(config: Pick<CameraDayCardConfig, "cameras">): CameraConfig[] {
    return (config.cameras ?? [])
        .map((camera) => (typeof camera === "string" ? { entity: camera } : camera))
        .filter((camera) => camera.entity);
}

export function shows(config: CameraDayCardConfig, part: Part): boolean {
    return !config.hide?.includes(part);
}

/** A title of only spaces is no title. Left out, the default is. */
export function titleOf(config: CameraDayCardConfig, fallback: string): string {
    return String(config.title ?? fallback).trim();
}

/** An icon set empty is none. Left out, the default is. */
export function iconOf(config: CameraDayCardConfig): string {
    return config.icon ?? DEFAULT_ICON;
}

/** A timeline and the cameras on it. */
export interface Timeline {
    /** Empty for a camera with a timeline of its own, which is named after the camera. */
    name: string;
    cameras: CameraConfig[];
}

export function timelinesOf(cameras: CameraConfig[]): Timeline[] {
    const timelines: Timeline[] = [];
    for (const camera of cameras) {
        const name = camera.timeline?.trim() ?? "";
        const shared = name ? timelines.find((timeline) => timeline.name === name) : undefined;
        if (shared) shared.cameras.push(camera);
        else timelines.push({ name, cameras: [camera] });
    }
    return timelines;
}

// A sections view's row and the gap between two
const ROW_PX = 56;
const ROW_GAP_PX = 8;

/** The parts' heights, each with the gap after it: the card's padding, header, pills, a timeline, and the axis and legend. */
const PART_PX = { padding: 32, header: 40, pills: 34, timeline: 17, timelinesEnd: 39 };

/**
 * The card's height follows from its options alone. The pictures have the rows asked for, half a row more or less, as
 * they take what is left when the other parts are rounded to whole rows.
 */
export function sizeOf(config: CameraDayCardConfig): { rows: number; height: number } {
    const header = titleOf(config, "-") !== "" || iconOf(config) !== "" || shows(config, "days");
    const timelines = timelinesOf(camerasOf(config)).length;
    const parts =
        PART_PX.padding +
        (header ? PART_PX.header : 0) +
        (shows(config, "kinds") ? PART_PX.pills : 0) +
        (shows(config, "timelines") && timelines ? timelines * PART_PX.timeline + PART_PX.timelinesEnd : 0);
    const rows = (config.picture_rows ?? PICTURE_ROWS.usual) + Math.round(parts / (ROW_PX + ROW_GAP_PX));
    return { rows, height: rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX };
}

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const within = (value: unknown, { least, most }: { least: number; most: number }) =>
    value == null || (Number.isInteger(value) && (value as number) >= least && (value as number) <= most);

type Test = (value: unknown) => boolean;
const text: Test = (value) => typeof value === "string";
const textOrNone: Test = (value) => value == null || text(value);
const flagOrNone: Test = (value) => value == null || typeof value === "boolean";

const CAMERA_FIELDS: Record<string, Test> = { entity: text, name: textOrNone, timeline: textOrNone, home: flagOrNone };
const KIND_FIELDS: Record<string, Test> = {
    icon: textOrNone,
    color: textOrNone,
    shown: flagOrNone,
    offered: flagOrNone,
    alerts_only: flagOrNone,
};

/** The first field the card can't use in any of these objects, by its place in the options, such as `cameras.home`. */
function wrongField(option: string, objects: unknown[], fields: Record<string, Test>): string | undefined {
    const wrong = objects.filter(isObject).flatMap((object) => Object.keys(fields).filter((name) => !fields[name]!(object[name])));
    return wrong.length ? `${option}.${wrong[0]}` : undefined;
}

/** The first option the card can't use, so that a mistyped one can't quietly mean the default. */
export function wrongOption(config: CameraDayCardConfig): string | undefined {
    const list = (value: unknown, test: Test) => value == null || (Array.isArray(value) && value.every(test));
    const checks: Array<[string, boolean]> = [
        ["cameras", list(config.cameras, (camera) => text(camera) || isObject(camera))],
        ["people", list(config.people, text)],
        ["hide", list(config.hide, (part) => PARTS.includes(part as Part))],
        ["icon", config.icon == null || text(config.icon)],
        ["picture_rows", within(config.picture_rows, PICTURE_ROWS)],
        ["days", within(config.days, DAYS)],
        [
            "kinds",
            config.kinds == null || (isObject(config.kinds) && Object.values(config.kinds).every((kind) => kind == null || isObject(kind))),
        ],
    ];
    return (
        checks.find(([, right]) => !right)?.[0] ??
        wrongField("cameras", config.cameras ?? [], CAMERA_FIELDS) ??
        wrongField("kinds", Object.values(config.kinds ?? {}), KIND_FIELDS)
    );
}
