/**
 * Writes the made-up day the README's screenshots are taken of: docs/screenshots.json, and its pictures, which are drawn,
 * in docs/pictures/. Run it with `node docs/screenshots.mjs` after changing either.
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { URL } from "node:url";
import { format, resolveConfig } from "prettier";

const MIDNIGHT = Date.parse("2026-10-14T00:00:00+03:00") / 1000;
const CLOCK = "2026-10-14T21:40:00+03:00";
const [SUNRISE, SUNSET] = [7.8, 18.3];

const CAMERAS = { front_door: "Front door", driveway: "Driveway", garden: "Garden" };
const OBJECTS = { front_door: ["person", "car", "dog"], driveway: ["person", "car"], garden: ["person", "dog", "cat"] };
const SOUNDS = { front_door: ["bark"] };

/** The hour, the camera, what was seen or heard, and where across the picture it was. */
const VISITS = [
    [2.4, "garden", "cat", 0.62],
    [7.5, "front_door", "person", 0.42],
    [8.15, "driveway", "person", 0.4],
    [10.6, "driveway", "car", 0.5],
    [10.7, "front_door", "person", 0.45, "parcel"],
    [12.9, "front_door", "bark", 0.5],
    [14.3, "garden", "dog", 0.4],
    [15.9, "driveway", "person", 0.55],
    [16.6, "front_door", "person", 0.36],
    [17.4, "garden", "person", 0.6],
    [18.9, "driveway", "car", 0.46],
    [19.3, "front_door", "person", 0.5, "parcel"],
    [20.8, "front_door", "person", 0.4],
];
/** The hours each of the household left and came home at. */
const HOUSEHOLD = { "person.emma": [8.2, 15.85], "person.noah": [7.55, 20.85] };
const DOWN = { garden: [4.1, 6.3] };

// ---- The pictures: a daylight one in colour, and a night one as an infrared camera sees it ----

const DAY = {
    sky: ["#9db8cc", "#d5e0e6"],
    ground: ["#8f9c6f", "#6f8054"],
    path: "#b9b2a6",
    trees: ["#4f6a4c", "#5f7a52"],
    wall: "#a9573f",
    trim: "#efe9df",
    door: "#2f4a57",
    glass: "#c9d9e0",
    coat: "#c2543a",
    legs: "#2d3442",
    skin: "#e2b795",
    fur: "#7a5233",
    car: "#3b6ea0",
    dark: "#22262b",
    box: "#c79a5f",
};
const NIGHT = {
    sky: ["#0d0f11", "#1d2023"],
    ground: ["#4a4e51", "#2a2d2f"],
    path: "#6b7073",
    trees: ["#24272a", "#2f3336"],
    wall: "#5d6265",
    trim: "#8b9194",
    door: "#2b2e31",
    glass: "#d9dcd8",
    coat: "#c5c9cb",
    legs: "#8d9295",
    skin: "#e3e6e7",
    fur: "#b4b9bb",
    car: "#aab0b3",
    dark: "#15171a",
    box: "#d5d8d9",
};

const PLACES = {
    front_door: (c) => `
        <rect x="560" width="294" height="372" fill="${c.wall}"/>
        ${[...Array(9)].map((_, i) => `<path d="M560 ${40 * i + 20}h294" stroke="#000" stroke-opacity=".12" stroke-width="3"/>`).join("")}
        <rect x="612" y="96" width="150" height="276" rx="4" fill="${c.trim}"/><rect x="624" y="108" width="126" height="264" fill="${c.door}"/>
        <rect x="646" y="130" width="82" height="80" rx="4" fill="${c.glass}"/><circle cx="640" cy="252" r="7" fill="${c.trim}"/>
        <path d="M600 372h180l40 34H560z" fill="${c.path}"/><path d="M560 406h260v16H560z" fill="#000" fill-opacity=".25"/>`,
    driveway: (c) => `
        <path d="M0 150l120-70 130 70v160H0z" fill="${c.wall}"/><path d="M0 150l120-70 130 70h24L120 60 0 128z" fill="${c.dark}"/>
        <rect x="54" y="176" width="136" height="134" fill="${c.trim}"/>${[0, 1, 2].map((i) => `<path d="M54 ${210 + 34 * i}h136" stroke="#000" stroke-opacity=".2" stroke-width="3"/>`).join("")}
        <path d="M360 262h150l260 218H120z" fill="${c.path}"/>`,
    garden: (c) => `
        ${[...Array(18)].map((_, i) => `<rect x="${i * 50}" y="206" width="36" height="86" rx="4" fill="${c.trim}" fill-opacity=".75"/>`).join("")}
        <path d="M0 232h854M0 268h854" stroke="${c.trim}" stroke-width="8"/>
        <path d="M640 480q-30-120-150-170h70q140 50 190 170z" fill="${c.path}"/>
        <circle cx="120" cy="330" r="46" fill="${c.trees[1]}"/><circle cx="176" cy="346" r="34" fill="${c.trees[0]}"/>`,
};

const THINGS = {
    person: (c, extra) => `
        <ellipse cy="232" rx="62" ry="9" fill="#000" fill-opacity=".25"/>
        <g stroke-linecap="round" fill="none"><path d="M-12 128l-10 96M12 128l14 94" stroke="${c.legs}" stroke-width="24"/>
        <path d="M-28 52q-22 34-14 74M28 52q20 28 10 62" stroke="${c.coat}" stroke-width="18"/></g>
        <path d="M-34 48q34-22 68 0l4 92q-38 14-76 0z" fill="${c.coat}"/><circle cy="12" r="22" fill="${c.skin}"/>
        <path d="M-23 10q0-26 23-26t23 26q-22-12-46 0z" fill="${c.dark}"/>
        ${extra === "parcel" ? `<rect x="-34" y="82" width="70" height="48" rx="3" fill="${c.box}"/><path d="M-2 82v48" stroke="${c.trim}" stroke-width="8"/>` : ""}`,
    car: (c) => `
        <ellipse cy="232" rx="180" ry="12" fill="#000" fill-opacity=".28"/>
        <path d="M-168 214v-44q2-26 34-32l54-10 44-44q10-10 28-10h62q18 0 30 14l36 44 34 8q14 4 14 22v52z" fill="${c.car}"/>
        <path d="M-66 126l32-32q6-6 16-6h16v38zM12 88h40q10 0 18 10l24 28H12z" fill="${c.glass}"/>
        ${[-104, 106].map((x) => `<circle cx="${x}" cy="212" r="29" fill="${c.dark}"/><circle cx="${x}" cy="212" r="12" fill="${c.trim}"/>`).join("")}`,
    dog: (c) => `
        <ellipse cy="232" rx="66" ry="7" fill="#000" fill-opacity=".25"/>
        <path d="M-52 164q-26-14-30-42" stroke="${c.fur}" stroke-width="10" stroke-linecap="round" fill="none"/>
        <path d="M-58 160q50-14 92-4l10-34 14 12 28 8q2 16-20 18-6 26-16 34v36H36l-4-30h-54l-8 30h-14v-36q-14-12-14-34z" fill="${c.fur}"/>`,
    cat: (c) => `
        <ellipse cy="232" rx="42" ry="6" fill="#000" fill-opacity=".25"/>
        <path d="M-34 200q-34-6-28-44" stroke="${c.fur}" stroke-width="8" stroke-linecap="round" fill="none"/>
        <path d="M-38 192q28-14 54-6l4-22 9 8h10l9-8 2 24q-4 12-16 14v28H22l-3-22h-36l-4 22h-12z" fill="${c.fur}"/>`,
    bark: () => "",
};

function picture([hour, camera, label, at, extra]) {
    const c = hour > SUNRISE && hour < SUNSET ? DAY : NIGHT;
    const gradient = (id, [from, to]) =>
        `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
    const trees = [30, 170, 300, 410, 520, 700, 810].map(
        (x, i) => `<path d="M${x} ${120 - ((i * 37) % 50)}L${x + 58} 290H${x - 58}z" fill="${c.trees[i % 2]}"/>`,
    );
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 854 480" width="854" height="480">
        <defs>${gradient("sky", c.sky)}${gradient("ground", c.ground)}
        <radialGradient id="edge" r=".75"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".45"/></radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="1.1"/></filter></defs>
        <g filter="url(#soft)"><rect width="854" height="290" fill="url(#sky)"/>${trees.join("")}
        <rect y="280" width="854" height="200" fill="url(#ground)"/>${PLACES[camera](c)}
        <g transform="translate(${Math.round(at * 854)} 196)">${THINGS[label](c, extra)}</g></g>
        <rect width="854" height="480" fill="url(#edge)"/></svg>`;
}

// ---- What Frigate and Home Assistant answer ----

const visits = VISITS.map((visit, index) => {
    const [hour, camera, label, at] = visit;
    const sound = label === "bark";
    const start_time = MIDNIGHT + Math.round(hour * 3600);
    return {
        visit,
        name: `${String(index + 1).padStart(2, "0")}-${label}.svg`,
        id: `${start_time}.0-made${index}`,
        camera,
        label,
        at,
        sound,
        start_time,
    };
});
const reviews = visits.map(({ id, camera, label, sound, start_time }) => ({
    id: `r-${id}`,
    camera,
    start_time,
    end_time: start_time + 35,
    severity: ["person", "car"].includes(label) ? "alert" : "detection",
    data: sound ? { audio: [label] } : { objects: [label], detections: [id] },
}));
const events = visits
    .filter(({ sound }) => !sound)
    .map(({ id, label, at }) => ({ id, label, has_snapshot: true, data: { top_score: 0.84, box: [at - 0.07, 0.38, 0.14, 0.5] } }));
const signed = visits.map(({ id, camera, sound, name }) => ({
    with: {
        path: sound
            ? `/api/frigate/frigate/clips/review/thumb-${camera}-r-${id}.webp`
            : `/api/frigate/frigate/snapshot/${id}?crop=0&bbox=0&timestamp=0&height=480`,
    },
    result: { path: `/local/pictures/${name}` },
}));

const states = {};
const entities = {};
const unique = {};
const add = (id, state, device, name, uniqueId, attributes) => {
    states[id] = { state, attributes: { friendly_name: `${CAMERAS[device]} ${name ?? ""}`.trim(), ...attributes } };
    entities[id] = { platform: "frigate", device_id: device, name };
    unique[id] = { unique_id: `made:${uniqueId}` };
};
for (const camera of Object.keys(CAMERAS)) {
    add(`camera.${camera}`, "streaming", camera, null, `camera:${camera}`, { client_id: "frigate", camera_name: camera });
    for (const label of OBJECTS[camera]) {
        add(`binary_sensor.${camera}_${label}_occupancy`, "off", camera, `${label} occupancy`, `occupancy_sensor:${camera}_${label}`);
    }
    for (const label of SOUNDS[camera] ?? [])
        add(`binary_sensor.${camera}_${label}_sound`, "off", camera, `${label} sound`, `audio_sensor:${camera}_${label}`);
}
states["person.emma"] = { state: "home", attributes: { friendly_name: "Emma" } };
states["person.noah"] = { state: "home", attributes: { friendly_name: "Noah" } };

const at = (hour) => MIDNIGHT + Math.round(hour * 3600);
const history = Object.fromEntries([
    ...Object.entries(HOUSEHOLD).map(([person, [left, came]]) => [
        person,
        [
            { s: "home", lu: at(0) },
            { s: "not_home", lu: at(left) },
            { s: "home", lu: at(came) },
        ],
    ]),
    ...Object.keys(CAMERAS).map((camera) => {
        const [from, to] = DOWN[camera] ?? [];
        const outage = from ? [{ s: "unavailable", lu: at(from) }, { s: "streaming", lu: at(to) }] : []; // prettier-ignore
        return [`camera.${camera}`, [{ s: "streaming", lu: at(0) }, ...outage]];
    }),
]);

const card = {
    type: "custom:camera-day-card",
    cameras: Object.keys(CAMERAS).map((camera) => ({ entity: `camera.${camera}` })),
    people: Object.keys(HOUSEHOLD),
};
const shown = (...labels) => Object.fromEntries(labels.map((label) => [label, { shown: true }]));
const plan = {
    clock: CLOCK,
    files: ["docs/pictures"],
    states,
    entities,
    devices: Object.fromEntries(Object.entries(CAMERAS).map(([id, name]) => [id, { name }])),
    commands: {
        "config/entity_registry/get_entries": [{ result: unique }],
        "frigate/reviews/get": [{ result: reviews }],
        "frigate/events/get": [{ result: events }],
        "history/history_during_period": [{ result: history }],
        "auth/sign_path": signed,
    },
    shots: [
        { name: "people", width: 500, card },
        { name: "types", width: 500, card: { ...card, kinds: shown("own", "car", "dog", "cat", "bark") } },
        { name: "picture", width: 500, card, clicks: [{ selector: ".tile" }] },
        { name: "pictures", width: 500, card: { ...card, hide: ["days", "kinds", "timelines"], picture_rows: 3 } },
    ],
};

const folder = new URL("pictures/", import.meta.url);
await rm(folder, { recursive: true, force: true });
await mkdir(folder);
for (const { visit, name } of visits) await writeFile(new URL(name, folder), `${picture(visit).replace(/>\s+</g, "><")}\n`);
const target = new URL("screenshots.json", import.meta.url);
await writeFile(target, await format(JSON.stringify(plan), { ...(await resolveConfig(target)), parser: "json" }));
