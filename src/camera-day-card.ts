/**
 * What the cameras saw on a day: a picture of every visit at once, and under them when each one was, on timelines. The
 * visits come from Frigate through its Home Assistant integration. The household's own comings and goings are told apart
 * by when their phones left and came home, and are a kind of their own.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { GRID, aim, bestObject, emptyHome, mostPictures, movesOf, outagesOf, pageOf, visitsOf } from "./day";
import type { DayData, HistoryState, Review, Span, TrackedObject, Visit } from "./day";
import "./editor";
import { Viewer } from "./format";
import { entityName } from "./hass";
import type { HomeAssistant } from "./hass";
import { OWN, PERSON, findSources, kindName, kindsOf, labelsOf } from "./kinds";
import type { Kind, OrderedLabel, Source } from "./kinds";
import { browserLanguage, translate } from "./localize/localize";
import { lookHeader, lookMessage, lookPills, nothingToShow, problem } from "./look";
import { SideScroll, sideScrollStyles } from "./side-scroll";
import { DAYS, PICTURE_ROWS, camerasOf, iconOf, shows, sizeOf, timelinesOf, titleOf, wrongOption } from "./types";
import type { CameraConfig, CameraDayCardConfig, Part, Timeline } from "./types";

declare const __CARD_VERSION__: string;

/** A day as it was last fetched. */
interface Day {
    start: number;
    end: number;
    data: DayData;
    /** The cameras Frigate has, by their entities. */
    sources: Map<string, Source>;
    /** When nobody was home. */
    empty: Span[];
    /** When a timeline's cameras were down, by the timeline's place. */
    outages: Span[][];
}

/** How often today is asked for again while the card is in view. */
const REFRESH_MS = 60_000;

/** The pictures' addresses are signed for a day and signed again after half of it. */
const SIGNED_S = 24 * 3600;

/** How much more than the day itself its history covers, for a move just over midnight. */
const MARGIN_S = 15 * 60;

/** The height the pictures are asked for in, enough for the enlarged one on a phone. */
const PICTURE_PX = 480;

/** The most cameras the card picker's example has. */
const STUB_CAMERAS = 4;

/** Frigate's cameras that are up, so the card shows something from the card picker. */
export function stubConfig(hass?: HomeAssistant): Record<string, unknown> {
    const cameras = Object.values(hass?.states ?? {})
        .filter((state) => state!.entity_id.startsWith("camera.") && state!.attributes.client_id && state!.attributes.camera_name)
        .map((state) => state!.entity_id)
        .sort();
    return { cameras: cameras.slice(0, STUB_CAMERAS).map((entity) => ({ entity })) };
}

export class CameraDayCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: CameraDayCardConfig;
    @state() private back = 0;
    /** The kinds turned on or off from their pills, which lasts until the page is loaded again. */
    @state() private turned = new Map<string, boolean>();
    @state() private page = 0;
    /** The visit enlarged with a tap, and the one a pointer on the timelines is at, by their keys. */
    @state() private open?: string;
    @state() private swept?: string;
    /** The visit whose picture a pointer is on, lit on its timeline. */
    @state() private lit?: string;
    @state() private day?: Day;
    @state() private labels: OrderedLabel[] = [];
    /** Why there is no day to show: the last answer was an error, or none of the cameras is Frigate's. */
    @state() private fault?: "failed" | "foreign";
    @state() private signed = new Map<string, { url: string; at: number }>();
    /** Pictures that didn't load. */
    @state() private broken = new Set<string>();
    private viewer?: Viewer;
    private kinds: Kind[] = [];
    /** The day's visits of the kinds that are on, the newest first. */
    private visits: Visit[] = [];
    private readonly signing = new Set<string>();
    /** The timeline a press began on, by its place. */
    private held?: number;
    private timer?: number;
    private asked = 0;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.aimAll());

    public constructor() {
        super();
        new SideScroll(this, () => this.renderRoot.querySelectorAll<HTMLElement>(".look-side-scroll"));
    }

    public static getConfigElement(): HTMLElement {
        return document.createElement("camera-day-card-editor");
    }

    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return stubConfig(hass);
    }

    public setConfig(config: CameraDayCardConfig): void {
        const wrong = config ? wrongOption(config) : "type";
        if (wrong) throw new Error(this.text("common.wrong_option").replace("{option}", wrong));
        const before = this.config;
        const same = (...options: string[]) => options.every((name) => JSON.stringify(before?.[name]) === JSON.stringify(config[name]));
        this.config = config;
        const back = shows(config, "days") ? Math.min(this.back, (config.days ?? DAYS.usual) - 1) : 0;
        if (!same("kinds", "hide")) this.turned = new Map();
        if (back === this.back && same("cameras", "people")) return;
        this.back = back;
        this.home();
        if (this.viewer && this.isConnected) void this.load();
    }

    public getCardSize(): number {
        return this.config ? Math.ceil(sizeOf(this.config).height / 50) : 1;
    }

    /** The rows follow from the options, so the layout tab can't change them. The card has one layout, a whole section wide. */
    public getGridOptions(): Record<string, number> {
        const { rows } = sizeOf(this.config ?? { type: "" });
        return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        this.resizes?.observe(this);
        this.timer = window.setInterval(this.refresh, REFRESH_MS);
        document.addEventListener("visibilitychange", this.refresh);
        // Put back on the page. The first time, the card starts when it gets its hass.
        if (this.viewer) this.start();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.resizes?.disconnect();
        window.clearInterval(this.timer);
        document.removeEventListener("visibilitychange", this.refresh);
        this.hass?.connection?.removeEventListener("ready", this.reconnected);
    }

    /** The card reads nothing but names from the states, so the house's other changes don't draw it again. */
    protected shouldUpdate(changed: PropertyValues): boolean {
        const previous = changed.get("hass") as HomeAssistant | undefined;
        if (!previous || changed.size > 1 || this.registryCame(previous)) return true;
        return (["locale", "language", "config", "formatEntityName"] as const).some((key) => previous[key] !== this.hass?.[key]);
    }

    /** Whether the entity registry, which can come after the card, has changed while the card has nothing to show. */
    private registryCame(previous: HomeAssistant | undefined): boolean {
        return !this.day && !!previous && previous.entities !== this.hass?.entities;
    }

    protected willUpdate(changed: PropertyValues): void {
        if (changed.has("hass") && this.hass) {
            const first = !this.viewer;
            this.viewer = new Viewer(this.language(), this.hass);
            if (first) this.start();
            else if (this.registryCame(changed.get("hass") as HomeAssistant | undefined)) void this.load();
        }
        if ((["labels", "config", "day", "turned"] as PropertyKey[]).some((name) => changed.has(name))) {
            this.kinds = kindsOf(this.labels, this.config?.kinds);
            this.visits = this.day ? visitsOf(this.day.data, this.kinds, new Set(this.chosen().map(({ label }) => label))) : [];
        }
    }

    protected updated(): void {
        this.aimAll();
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    // ---- The data ----

    private start(): void {
        this.hass!.connection?.addEventListener("ready", this.reconnected);
        this.reconnected();
    }

    /** A past day doesn't change, so it is asked for again only when midnight has made it another day. */
    private readonly refresh = (): void => {
        if (document.visibilityState !== "visible" || !this.viewer) return;
        const { start } = this.viewer.day(Date.now() / 1000, this.back);
        if (this.back === 0 || this.fault || this.day?.start !== start) void this.load();
    };

    /**
     * Home Assistant forgets the addresses it has signed when it restarts, which it may have done while the card was out of
     * touch or off the page. It counts a picture asked for with a dead one as a failed login, and can ban the device for them.
     */
    private readonly reconnected = (): void => {
        this.signed = new Map();
        this.signing.clear();
        this.broken = new Set();
        void this.load();
    };

    private async load(): Promise<void> {
        const { hass, config, viewer } = this;
        const cameras = camerasOf(config ?? {});
        const ask = ++this.asked;
        if (!hass?.entities || !viewer || !cameras.length) return;
        const now = Date.now() / 1000;
        const { start, end } = viewer.day(now, this.back);
        const people = config!.people ?? [];
        try {
            const sources = await findSources(hass, cameras);
            if (ask !== this.asked) return;
            if (!sources.size) {
                this.day = undefined;
                this.fault = "foreign";
                return;
            }
            const labels = labelsOf(sources.values(), hass.states, people.length > 0);
            const [{ reviews, objects }, history] = await Promise.all([
                this.frigate([...sources.values()], labels, start, end),
                hass.callWS<Record<string, HistoryState[]>>({
                    type: "history/history_during_period",
                    start_time: new Date((start - MARGIN_S) * 1000).toISOString(),
                    end_time: new Date(Math.min(end + MARGIN_S, now) * 1000).toISOString(),
                    entity_ids: [...people, ...sources.keys()],
                    minimal_response: true,
                    no_attributes: true,
                    significant_changes_only: false,
                }),
            ]);
            // Another day has been picked meanwhile, or a newer answer is coming.
            if (ask !== this.asked) return;
            const until = Math.min(end, now);
            const known = (id: string) => history[id] ?? [];
            // A camera Frigate no longer has is down for good.
            const states = ({ entity }: CameraConfig) => (sources.has(entity) ? known(entity) : [{ s: "unavailable", lu: start }]);
            this.day = {
                start,
                end,
                data: {
                    // The reviews that went on over midnight are in both days' answers, and belong to the day they started on.
                    reviews: reviews.filter((review) => review.start_time >= start),
                    objects: new Map(objects.map((object) => [object.id, object])),
                    moves: movesOf(Object.fromEntries(people.map((person) => [person, known(person)]))),
                    away: new Set(cameras.filter(({ home }) => home === false).map(({ entity }) => entity)),
                    now,
                },
                sources,
                empty: emptyHome(people.map(known), start, until),
                outages: timelinesOf(cameras).map((timeline) => outagesOf(timeline.cameras.map(states), start, until)),
            };
            this.labels = labels;
            this.fault = undefined;
            // A visit still going on gets its picture only once it is over.
            if (this.broken.size) this.broken = new Set();
        } catch (error) {
            if (ask !== this.asked) return;
            console.warn("camera-day-card:", error);
            this.fault = "failed";
            // What the card has is kept, unless midnight has made it another day's.
            if (this.day?.start !== start) this.day = undefined;
        }
    }

    /** The day's review items, each with its camera's entity in place of Frigate's name for it, and the objects tracked in them. */
    private async frigate(sources: Source[], labels: OrderedLabel[], start: number, end: number) {
        const objects = labels.filter(({ label, sound }) => !sound && label !== OWN).map(({ label }) => label);
        const answers = await Promise.all(
            [...new Set(sources.map(({ instance }) => instance))].map(async (instance) => {
                const own = sources.filter((source) => source.instance === instance);
                const which = { instance_id: instance, cameras: own.map(({ camera }) => camera), limit: 1000 };
                const [reviews, tracked] = await Promise.all([
                    this.ask<Review[]>({ type: "frigate/reviews/get", ...which, after: start, before: end }),
                    // A tracked object can start before the review item it is in.
                    objects.length
                        ? this.ask<TrackedObject[]>({
                              type: "frigate/events/get",
                              ...which,
                              labels: objects,
                              after: Math.floor(start - MARGIN_S),
                              before: Math.ceil(end),
                          })
                        : [],
                ]);
                const entityOf = (camera: string) => own.find((source) => source.camera === camera)?.entity ?? camera;
                return { reviews: reviews.map((review) => ({ ...review, camera: entityOf(review.camera) })), tracked };
            }),
        );
        return { reviews: answers.flatMap(({ reviews }) => reviews), objects: answers.flatMap(({ tracked }) => tracked) };
    }

    /** The integration passes Frigate's answer on as text. */
    private async ask<T>(message: Record<string, unknown>): Promise<T> {
        const answer = await this.hass!.callWS<T | string>(message);
        return typeof answer === "string" ? (JSON.parse(answer) as T) : answer;
    }

    // ---- The pictures ----

    /** The signed address of a picture, once Home Assistant has given it, and none that may be dead. */
    private address(path: string): string | undefined {
        const known = this.signed.get(path);
        if (this.hass?.connected === false) {
            // Only a picture that is on the page already, as the browser has it and doesn't ask for it again.
            const drawn = [...this.renderRoot.querySelectorAll(".stage img")].map((image) => image.getAttribute("src"));
            return known && drawn.includes(known.url) ? known.url : undefined;
        }
        const age = known ? (Date.now() - known.at) / 1000 : Infinity;
        if (age < SIGNED_S / 2) return known!.url;
        if (this.hass && !this.signing.has(path)) {
            this.signing.add(path);
            this.hass
                .callWS<{ path: string }>({ type: "auth/sign_path", path, expires: SIGNED_S })
                .then(({ path: url }) => (this.signed = new Map(this.signed).set(path, { url, at: Date.now() })))
                .catch(() => (this.broken = new Set(this.broken).add(path)))
                .finally(() => this.signing.delete(path));
        }
        return age < SIGNED_S ? known!.url : undefined;
    }

    /**
     * A visit's picture, on the one it is of. Frigate keeps its snapshots for a shorter time than the visits, and the small
     * picture of the review item stands in for one that is gone, or for a sound, which has none.
     */
    private picture(visit: Visit): TemplateResult {
        const { camera = "", instance = "" } = this.day!.sources.get(visit.camera) ?? {};
        const base = `/api/frigate/${instance}`;
        const object = bestObject(visit, this.day!.data.objects);
        const longest = visit.reviews.reduce((a, b) => ((b.end_time ?? 0) - b.start_time > (a.end_time ?? 0) - a.start_time ? b : a));
        const snapshot = object && `${base}/snapshot/${object.id}?crop=0&bbox=0&timestamp=0&height=${PICTURE_PX}`;
        const path = [snapshot, `${base}/clips/review/thumb-${camera}-${longest.id}.webp`].find(
            (candidate) => candidate && !this.broken.has(candidate),
        );
        if (!path) return html`<div class="gone"><ha-icon icon="mdi:image-off-outline"></ha-icon></div>`;
        const [left, top, width, height] = (path === snapshot && object!.data.box) || [0, 0, 1, 1];
        const url = this.address(path);
        if (!url) return html`<div class="gone"></div>`;
        return html`${keyed(
            path,
            html`<img
                src=${url}
                alt=""
                data-x=${left + width / 2}
                data-y=${top + height / 2}
                @load=${(event: Event) => this.aim(event.target as HTMLImageElement)}
                @error=${() => (this.broken = new Set(this.broken).add(path))}
            />`,
        )}`;
    }

    private aim(image: HTMLImageElement): void {
        const { clientWidth, clientHeight, naturalWidth, naturalHeight, dataset } = image;
        if (!naturalWidth || !clientWidth) return;
        const scale = Math.max(clientWidth / naturalWidth, clientHeight / naturalHeight);
        const x = aim(Number(dataset.x), naturalWidth * scale, clientWidth);
        const y = aim(Number(dataset.y), naturalHeight * scale, clientHeight);
        image.style.objectPosition = `${x}% ${y}%`;
    }

    private aimAll(): void {
        this.renderRoot.querySelectorAll<HTMLImageElement>("img[data-x]").forEach((image) => this.aim(image));
    }

    // ---- What is chosen ----

    private step(by: number): void {
        this.back -= by;
        this.day = undefined;
        this.fault = undefined;
        this.home();
        void this.load();
    }

    /** Back to the first pictures. */
    private home(): void {
        this.page = 0;
        this.open = undefined;
        this.swept = undefined;
        this.lit = undefined;
    }

    /** The kinds that have a pill. */
    private offered(): Kind[] {
        return shows(this.config!, "kinds") ? this.kinds.filter(({ offered }) => offered) : [];
    }

    private isOn(kind: Kind): boolean {
        return (this.offered().includes(kind) ? this.turned.get(kind.label) : undefined) ?? kind.shown;
    }

    private chosen(): Kind[] {
        return this.kinds.filter((kind) => this.isOn(kind));
    }

    private turn(kind: Kind): void {
        this.turned = new Map(this.turned).set(kind.label, !this.isOn(kind));
        this.home();
    }

    /** The visit nearest the pointer on the timeline it is at, or on any when that one has none. */
    private sweep(event: PointerEvent): void {
        const { day, visits } = this;
        const tracks = [...this.renderRoot.querySelectorAll(".track")].map((track) => track.getBoundingClientRect());
        if (!day || !tracks.length) return;
        const off = ({ top, height }: DOMRect) => Math.abs(event.clientY - top - height / 2);
        const row = tracks.reduce((best, track, index) => (off(track) < off(tracks[best]!) ? index : best), 0);
        // A finger drawn along a timeline strays from it.
        if (event.type === "pointerdown") this.held = row;
        const { cameras } = timelinesOf(camerasOf(this.config!))[this.held ?? row]!;
        const own = visits.filter(({ camera }) => cameras.some(({ entity }) => entity === camera));
        const { left, width } = tracks[0]!;
        const at = day.start + ((event.clientX - left) / width) * (day.end - day.start);
        const gap = (visit: Visit) => Math.abs(visit.start - at);
        this.swept = (own.length ? own : visits).reduce<Visit | undefined>((a, b) => (a && gap(a) <= gap(b) ? a : b), undefined)?.key;
    }

    private readonly sweeping = {
        // A mouse sweeps without a button down. What a press ends on stays enlarged, as a lifted finger has no place to be.
        move: (event: PointerEvent) => this.sweep(event),
        up: (event: PointerEvent) => {
            this.sweep(event);
            this.held = undefined;
            if (this.swept) this.open = this.swept;
        },
        end: () => {
            this.held = undefined;
            this.swept = undefined;
        },
        /** The arrow keys go from visit to visit, the first press to the newest one. */
        key: (event: KeyboardEvent) => {
            if (event.key === "Escape") this.open = undefined;
            const by = event.key === "ArrowLeft" ? 1 : event.key === "ArrowRight" ? -1 : 0;
            if (!by || !this.visits.length) return;
            event.preventDefault();
            const at = this.visits.findIndex(({ key }) => key === this.open);
            this.open = this.visits[at < 0 ? 0 : Math.min(Math.max(at + by, 0), this.visits.length - 1)]!.key;
        },
    };

    // ---- What is said ----

    private cameraName(entity: string): string {
        return (
            camerasOf(this.config!)
                .find((camera) => camera.entity === entity)
                ?.name?.trim() || entityName(this.hass, entity)
        );
    }

    private timelineName({ name, cameras }: Timeline): string {
        return name || this.cameraName(cameras[0]!.entity);
    }

    private isAlone(visit: Visit): boolean {
        const { data, empty } = this.day!;
        return visit.kind === PERSON && !data.away.has(visit.camera) && empty.some(([from, to]) => visit.start >= from && visit.start < to);
    }

    private dayName(): string {
        if (this.back < 2) return this.text(this.back ? "card.yesterday" : "card.today");
        return this.viewer!.date(this.viewer!.day(Date.now() / 1000, this.back).start);
    }

    /** The icon of a visit's kind in its colour, needed only while there are several to tell apart. */
    private sign({ kind: label }: Visit): TemplateResult | typeof nothing {
        const kind = this.chosen().length > 1 ? this.kinds.find((kind) => kind.label === label) : undefined;
        return kind ? html`<ha-icon class="sign" icon=${kind.icon} style="color: ${kind.color}"></ha-icon>` : nothing;
    }

    /** What a visit's picture is of, in words. */
    private described(visit: Visit): string {
        return [kindName(this.language(), visit.kind), this.cameraName(visit.camera), this.viewer!.clock(visit.start)].join(", ");
    }

    // ---- The card ----

    protected render(): TemplateResult | typeof nothing {
        const { config, viewer } = this;
        if (!config || !viewer) return nothing;
        const height = this.layout === "grid" ? "100%" : `${sizeOf(config).height}px`;
        // Of the other parts only the title and the icon stay beside a problem.
        const stuck = !camerasOf(config).length || (!this.day && !!this.fault);
        const has = (part: Part) => shows(config, part) && !stuck;
        return html`<ha-card style="height: ${height}">
            ${
                // An earlier day that can't be had has its arrows, or there would be no way back from it.
                this.renderHeader(has("days") || (shows(config, "days") && this.back > 0))
            }
            <div class="stage">${this.renderStage()}</div>
            ${has("kinds") ? this.renderPills() : nothing} ${has("timelines") ? this.renderTimelines() : nothing}
        </ha-card>`;
    }

    private renderHeader(days: boolean): TemplateResult | typeof nothing {
        const config = this.config!;
        const title = titleOf(config, this.text("common.title"));
        const icon = iconOf(config);
        if (!title && !icon && !days) return nothing;
        const arrow = (by: number, icon: string, label: string, disabled: boolean) =>
            html`<button class="round" ?disabled=${disabled} aria-label=${label} title=${label} @click=${() => this.step(by)}>
                <ha-icon icon=${icon}></ha-icon>
            </button>`;
        return html`<div class="look-header">
            ${icon ? html`<span class="look-disc"><ha-icon icon=${icon}></ha-icon></span>` : nothing}
            <span class="look-title" title=${title || nothing}>${title}</span>
            ${
                days
                    ? html`<div class="stepper">
                          ${arrow(-1, "mdi:chevron-left", this.text("card.earlier_day"), this.back >= (config.days ?? DAYS.usual) - 1)}
                          <span class="date">${this.dayName()}</span>
                          ${arrow(1, "mdi:chevron-right", this.text("card.later_day"), this.back === 0)}
                      </div>`
                    : nothing
            }
        </div>`;
    }

    private renderStage(): TemplateResult | typeof nothing {
        const { day, visits } = this;
        const cameras = camerasOf(this.config!);
        if (!cameras.length) return problem("setup", this.text("common.no_cameras"));
        if (this.fault === "foreign")
            return problem("missing", this.text("common.not_frigate"), { ids: cameras.map(({ entity }) => entity) });
        if (!day) return this.fault ? problem("unavailable", this.text("common.unavailable")) : nothing;
        const enlarged = visits.find((visit) => visit.key === (this.swept ?? this.open));
        if (enlarged) return this.renderEnlarged(enlarged);
        if (visits.length) return this.renderMosaic();
        if (this.chosen().length) return nothingToShow("mdi:check", this.text("card.none"), { middle: true });
        return nothingToShow("mdi:eye-off-outline", this.text("card.nothing_chosen"), { middle: true });
    }

    private renderEnlarged(visit: Visit): TemplateResult {
        const { visits } = this;
        const index = visits.indexOf(visit);
        const moves = visit.moves
            .map(({ person, home }) => this.text(home ? "card.came" : "card.left").replace("{name}", () => entityName(this.hass, person)))
            .join(", ");
        const note = moves || (this.isAlone(visit) ? this.text("card.nobody_home") : "");
        const go = (to: Visit | undefined, place: string, icon: string, label: string) =>
            to
                ? html`<button class="round over ${place}" aria-label=${label} title=${label} @click=${() => (this.open = to.key)}>
                      <ha-icon icon=${icon}></ha-icon>
                  </button>`
                : nothing;
        const all = this.text("card.all_pictures");
        const place = `${this.viewer!.clock(visit.start)} ${this.cameraName(visit.camera)}`;
        return html`${this.picture(visit)}
            <div class="notes">
                <span class="plate" title=${place}>${this.sign(visit)}${place}</span>
                ${note ? html`<span class="plate ${moves ? "quiet" : "alone"}" title=${note}>${note}</span>` : nothing}
            </div>
            ${
                this.swept
                    ? nothing
                    : html`${go(visits[index + 1], "earlier", "mdi:chevron-left", this.text("card.earlier_picture"))}
                          ${go(visits[index - 1], "later", "mdi:chevron-right", this.text("card.later_picture"))}
                          <button class="round over corner" aria-label=${all} title=${all} @click=${() => (this.open = undefined)}>
                              <ha-icon icon="mdi:view-grid-outline"></ha-icon>
                          </button>`
            }`;
    }

    private renderMosaic(): TemplateResult {
        const { visits } = this;
        // A page can run out as the day is asked for again.
        const most = mostPictures(this.config!.picture_rows ?? PICTURE_ROWS.usual);
        const page = pageOf(visits, this.page, most).shown.length ? this.page : 0;
        const { shown, left } = pageOf(visits, page, most);
        const [columns, rows, wide = 1, high = 1] = GRID[shown.length + (left.length ? 1 : 0)]!;
        const named = new Set(visits.map((visit) => visit.camera)).size > 1;
        const more = this.text("card.more").replace("{count}", String(left.length));
        const newer = this.text("card.newer");
        return html`<div
                class="mosaic"
                style="grid-template-columns: repeat(${columns}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr))"
            >
                ${shown.map(
                    (visit, index) =>
                        html`<button
                            class="tile ${visit.key === this.lit ? "lit" : ""}"
                            style=${index === 0 ? `grid-column: span ${wide}; grid-row: span ${high}` : nothing}
                            aria-label=${this.described(visit)}
                            title=${this.described(visit)}
                            @pointerenter=${() => (this.lit = visit.key)}
                            @pointerleave=${() => (this.lit = undefined)}
                            @click=${() => (this.open = visit.key)}
                        >
                            ${this.picture(visit)}
                            <span class="plate ${this.isAlone(visit) ? "alone" : ""}"
                                >${this.sign(visit)}${this.viewer!.clock(visit.start)}${
                                    named ? html`<span class="camera"> ${this.cameraName(visit.camera)}</span>` : nothing
                                }</span
                            >
                        </button>`,
                )}
                ${
                    left.length
                        ? html`<button class="tile rest" aria-label=${more} title=${more} @click=${() => (this.page = page + 1)}>
                              ${this.picture(left[0]!)}<span class="count">+${left.length}</span>
                          </button>`
                        : nothing
                }
            </div>
            ${
                page
                    ? html`<button class="round over corner" aria-label=${newer} title=${newer} @click=${() => (this.page = page - 1)}>
                          <ha-icon icon="mdi:chevron-left"></ha-icon>
                      </button>`
                    : nothing
            }`;
    }

    private renderPills(): TemplateResult {
        return html`<div class="look-pills look-side-scroll" role="group">
            ${this.offered().map((kind) => {
                const on = this.isOn(kind);
                return html`<button
                    class="look-pill ${on ? "on" : ""}"
                    aria-pressed=${on ? "true" : "false"}
                    @click=${() => this.turn(kind)}
                >
                    <ha-icon icon=${kind.icon} style="color: ${kind.color}"></ha-icon>${kindName(this.language(), kind.label)}
                </button>`;
            })}
        </div>`;
    }

    private renderTimelines(): TemplateResult | typeof nothing {
        const { day, visits, kinds } = this;
        const zone = this.viewer!.zone;
        const timelines = timelinesOf(camerasOf(this.config!));
        if (!timelines.length) return nothing;
        const { start, end } = day ?? this.viewer!.day(Date.now() / 1000, this.back);
        const current = this.swept ?? this.open ?? this.lit;
        const enlarged = visits.find(({ key }) => key === (this.swept ?? this.open));
        const elsewhere = ({ cameras }: Timeline) => cameras.every(({ home }) => home === false);
        const share = (time: number) => ((time - start) / (end - start)) * 100;
        // The clocks are changed on some days, so an hour isn't always a 24th of the day.
        const hour = (hour: number) => share(zone.at(zone.day(start * 1000), hour) / 1000);
        const spans = (list: Span[] | undefined, kind: string) =>
            list?.map(([from, to]) => html`<i class=${kind} style="left: ${share(from)}%; width: ${share(to) - share(from)}%"></i>`);
        const mark = ({ key, kind, start }: Visit) =>
            html`<i
                class="mark ${key === current ? "lit" : ""}"
                style="left: ${share(start)}%; --kind: ${kinds.find(({ label }) => label === kind)?.color}"
            ></i>`;
        // The pills are the legend of the colours where there are any.
        const legend = shows(this.config!, "kinds") || this.chosen().length < 2 ? [] : this.chosen();
        return html`<div class="timelines">
            <div
                class="tracks"
                tabindex="0"
                role="img"
                aria-label=${[this.text("card.timelines"), ...(enlarged ? [this.described(enlarged)] : [])].join(", ")}
                @pointerdown=${this.sweeping.move}
                @pointermove=${this.sweeping.move}
                @pointerup=${this.sweeping.up}
                @pointerleave=${this.sweeping.end}
                @pointercancel=${this.sweeping.end}
                @keydown=${this.sweeping.key}
            >
                ${timelines.map((timeline, index) => {
                    const name = this.timelineName(timeline);
                    const own = new Set(timeline.cameras.map(({ entity }) => entity));
                    return html`<span class="name" title=${name}>${name}</span>
                        <div class="track">
                            ${elsewhere(timeline) ? nothing : spans(day?.empty, "empty")}${spans(day?.outages[index], "down")}${visits
                                .filter(({ camera }) => own.has(camera))
                                .map(mark)}
                        </div>`;
                })}
                <div class="axis">
                    ${[0, 6, 12, 18, 24].map((at) => html`<span style="left: ${hour(at)}%">${this.viewer!.hour(at)}</span>`)}
                </div>
            </div>
            <div class="key look-side-scroll">
                ${legend.map(
                    ({ label, icon, color }) =>
                        html`<span><ha-icon icon=${icon} style="color: ${color}"></ha-icon>${kindName(this.language(), label)}</span>`,
                )}
                ${
                    this.config!.people?.length && !timelines.every(elsewhere)
                        ? html`<span class="empty">${this.text("card.nobody_home")}</span>`
                        : nothing
                }
                <span class="down">${this.text("card.offline")}</span>
            </div>
        </div>`;
    }

    static styles: CSSResultGroup = [
        lookHeader,
        lookPills,
        lookMessage,
        sideScrollStyles,
        css`
            :host {
                display: block;
                height: 100%;
                container-type: inline-size;
                --plate: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
                --shade: color-mix(in srgb, var(--primary-color) 14%, transparent);
                --down: color-mix(in srgb, var(--error-color, #db4437) 45%, transparent);
            }

            ha-card {
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 8px;
                padding: 16px;
                overflow: hidden;
                color: var(--primary-text-color);
                transition: none;
            }

            ha-card > * {
                flex: none;
            }

            @container (max-width: 399px) {
                ha-card {
                    padding: 12px;
                }
            }

            .stepper {
                flex: none;
                display: flex;
                align-items: center;
            }

            .date {
                min-width: 58px;
                text-align: center;
                font-size: 13px;
                line-height: 20px;
                white-space: nowrap;
            }

            .round {
                flex: none;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 32px;
                height: 32px;
                padding: 0;
                border: 0;
                border-radius: 50%;
                line-height: 0;
                background: none;
                color: var(--secondary-text-color);
                cursor: pointer;
                --mdc-icon-size: 20px;
            }

            .round:disabled {
                opacity: 0.3;
                cursor: default;
            }

            .round:focus-visible,
            .tile:focus-visible,
            .tracks:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: -2px;
            }

            .round:focus-visible {
                outline-offset: 1px;
            }

            .stage {
                flex: 1 1 0;
                min-height: 0;
                position: relative;
                display: flex;
                border-radius: 10px;
                overflow: hidden;
                background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            }

            .stage img {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                object-fit: cover;
            }

            .gone {
                position: absolute;
                inset: 0;
                display: grid;
                place-items: center;
                color: var(--secondary-text-color);
                --mdc-icon-size: 24px;
            }

            .plate {
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                font-size: 12px;
                line-height: 18px;
                padding: 1px 7px;
                border-radius: 6px;
                background: var(--plate);
                color: var(--primary-text-color);
            }

            .plate.quiet {
                color: var(--secondary-text-color);
            }

            /* Drawn towards the text's colour, as the default theme's orange can't be read on white */
            .plate.alone {
                color: color-mix(in srgb, var(--warning-color, #ffa600) 65%, var(--primary-text-color));
            }

            .notes {
                position: absolute;
                inset: auto 6px 6px;
                display: flex;
                justify-content: space-between;
                gap: 6px;
            }

            /* Cut only when it would leave the note beside it too little room */
            .notes .plate:first-child:not(:last-child) {
                flex: none;
                box-sizing: border-box;
                max-width: 65%;
            }

            /* A button over a picture needs a ground of its own to be seen on it */
            .round.over {
                position: absolute;
                background: var(--plate);
                color: var(--primary-text-color);
            }

            .earlier,
            .later {
                top: calc(50% - 16px);
            }

            .earlier {
                left: 6px;
            }

            .later {
                right: 6px;
            }

            .corner {
                top: 6px;
                right: 6px;
            }

            .mosaic {
                flex: 1;
                display: grid;
                gap: 4px;
                min-width: 0;
            }

            .tile {
                position: relative;
                min-width: 0;
                min-height: 0;
                padding: 0;
                border: 0;
                border-radius: 8px;
                overflow: hidden;
                font: inherit;
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                cursor: pointer;
                container: tile / inline-size;
            }

            .tile .plate {
                position: absolute;
                left: 4px;
                bottom: 4px;
                max-width: calc(100% - 8px);
                box-sizing: border-box;
                font-size: 11px;
                line-height: 15px;
                padding: 1px 5px;
                border-radius: 5px;
            }

            /* A name cut to its first letters tells nothing, and the timelines tell the place too */
            @container tile (max-width: 90px) {
                .camera {
                    display: none;
                }
            }

            /* Over the picture, which would cover an inset shadow of the tile's own */
            .tile::after {
                content: "";
                position: absolute;
                inset: 0;
                border-radius: 8px;
            }

            .tile.lit::after {
                box-shadow: inset 0 0 0 2px var(--primary-text-color);
            }

            .rest img {
                filter: brightness(0.4);
            }

            .count {
                position: absolute;
                inset: 0;
                display: grid;
                place-items: center;
                font-size: 20px;
                line-height: 24px;
                color: #fff;
            }

            /* A pill's height, so the pictures don't jump when the pills come with the first answer */
            .look-pills {
                min-height: 26px;
            }

            /* The icon says which kind a colour is, on the pills, the pictures and in the legend */
            .look-pill ha-icon,
            .sign,
            .key ha-icon {
                display: inline-flex;
                line-height: 0;
                vertical-align: middle;
                --mdc-icon-size: 15px;
                margin-inline-end: 5px;
            }

            .look-pill ha-icon {
                margin-top: -2px;
            }

            .sign {
                --mdc-icon-size: 13px;
                margin-top: -2px;
                margin-inline-end: 3px;
            }

            /* Inside, as the row cuts off what is outside it */
            .look-pill:focus-visible {
                outline-offset: -2px;
            }

            .timelines {
                display: flex;
                flex-direction: column;
                gap: 3px;
                font-size: 12px;
                line-height: 14px;
                color: var(--secondary-text-color);
            }

            .tracks {
                display: grid;
                grid-template-columns: fit-content(80px) minmax(0, 1fr);
                align-items: center;
                gap: 3px 8px;
                /* Room for the focus ring, which would cover the names */
                margin: -2px;
                padding: 2px;
                border-radius: 4px;
                cursor: ew-resize;
                touch-action: pan-y;
                user-select: none;
                -webkit-user-select: none;
            }

            .name {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .track {
                position: relative;
                box-sizing: border-box;
                height: 14px;
                border: 1px solid color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                border-radius: 4px;
                overflow: hidden;
                background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            }

            .track i {
                position: absolute;
                top: 0;
                bottom: 0;
            }

            .track .empty,
            .key .empty::before {
                background: var(--shade);
            }

            .track .down,
            .key .down::before {
                background: repeating-linear-gradient(135deg, var(--down) 0 2px, transparent 2px 5px);
            }

            .track .mark {
                top: 1px;
                bottom: 1px;
                width: 4px;
                margin-left: -2px;
                border-radius: 2px;
                background: var(--kind);
            }

            .track .mark.lit {
                z-index: 1;
                top: 0;
                bottom: 0;
                width: 6px;
                margin-left: -3px;
                background: var(--primary-color);
            }

            .axis {
                grid-column: 2;
                position: relative;
                height: 14px;
                font-size: 10.5px;
                white-space: nowrap;
            }

            .axis span {
                position: absolute;
                transform: translateX(-50%);
            }

            .axis span:first-child {
                transform: none;
            }

            .axis span:last-child {
                transform: translateX(-100%);
            }

            .key {
                gap: 14px;
                font-size: 11px;
                white-space: nowrap;
            }

            .key ha-icon {
                --mdc-icon-size: 13px;
                margin-top: -2px;
                margin-inline-end: 4px;
            }

            .key .empty::before,
            .key .down::before {
                content: "";
                display: inline-block;
                width: 14px;
                height: 8px;
                margin-inline-end: 5px;
                border-radius: 2px;
                box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
            }

            @media (hover: hover) {
                .round:hover:not(:disabled) {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .round.over:hover {
                    background: color-mix(in srgb, var(--secondary-text-color) 24%, var(--card-background-color, #fff));
                }

                .tile:hover::after {
                    box-shadow: inset 0 0 0 2px var(--primary-text-color);
                }
            }
        `,
    ];
}

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

if (!customElements.get("camera-day-card")) {
    customElements.define("camera-day-card", CameraDayCard);
    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "camera-day-card",
        name: translate(browserLanguage(), "common.name"),
        description: translate(browserLanguage(), "common.description"),
        documentationURL: "https://github.com/jesmak/camera-day-card",
        preview: true,
    });
    console.info(
        `%c CAMERA-DAY-CARD %c ${__CARD_VERSION__} `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );
}
