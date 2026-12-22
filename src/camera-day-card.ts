/**
 * Whom the cameras saw on a day: a picture of every visit at once, and under them when each one was, on a lane for each
 * place. The visits come from Frigate through its Home Assistant integration. The household's own comings and goings are
 * told apart by when their phones left and came home. They have a pill of their own, and are dimmed among the people.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { GRID, aim, bestObject, clock, dayName, dayStart, emptyHome, movesOf, outagesOf, pageOf, visitsOf } from "./day";
import type { HistoryState, Kind, Review, Span, TrackedObject, Visit } from "./day";
import { lookHeader, lookMessage, lookPills, nothingToShow, problem } from "./look";

declare const __CARD_VERSION__: string;

interface Lane {
    name: string;
    /** Frigate's names of the cameras, each with the name shown on its pictures. */
    cameras: Record<string, string>;
    /** false for a place other than home, where the household's moves at home mean nothing. */
    home?: boolean;
}

interface CardConfig {
    type: string;
    title?: string;
    icon?: string;
    lanes: Lane[];
    people?: string[];
    days?: number;
    rows?: number;
    /** The Frigate integration's instance. */
    instance?: string;
}

interface HomeAssistant {
    states: Record<string, { attributes: Record<string, unknown> } | undefined>;
    callWS<T>(message: Record<string, unknown>): Promise<T>;
    connection?: {
        addEventListener(event: "ready", listener: () => void): void;
        removeEventListener(event: "ready", listener: () => void): void;
    };
}

/** A day as it was last fetched. */
interface Day {
    start: number;
    end: number;
    visits: Visit[];
    objects: Map<string, TrackedObject>;
    /** When nobody was home. */
    empty: Span[];
    /** When a lane's cameras were down, by the lane's place in the config. */
    outages: Span[][];
}

// A sections view's row and the gap between two
const ROW_PX = 56;
const ROW_GAP_PX = 8;
const ROWS = { least: 6, usual: 7, most: 12 };

/** How far back the arrows go: as far as Home Assistant's recorder tells who was home (`purge_keep_days`). */
const DAYS = 14;

/** How often today is asked for again while the card is in view. */
const REFRESH_MS = 60_000;

/** The pictures' addresses are signed for a day and signed again after half of it. */
const SIGNED_S = 24 * 3600;

/** How much more than the day itself its history covers, for a move just over midnight. */
const MARGIN_S = 15 * 60;

/** The height the pictures are asked for in, enough for the enlarged one on a phone. */
const PICTURE_PX = 480;

const KINDS: { kind: Kind; name: string; none: string }[] = [
    { kind: "person", name: "Ihmiset", none: "Ei ihmisiä" },
    { kind: "own", name: "Omat", none: "Ei omia tuloja tai lähtöjä" },
    { kind: "car", name: "Autot", none: "Ei autoja" },
    { kind: "bark", name: "Haukut", none: "Ei haukkua" },
];

export class CameraDayCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    // "grid" in a sections view, where Home Assistant sets it
    @property({ attribute: false }) public layout?: string;
    @state() private config?: CardConfig;
    @state() private back = 0;
    @state() private kind: Kind = "person";
    @state() private page = 0;
    /** The visit enlarged with a tap, and the one a pointer on the lanes is at, by their keys. */
    @state() private open?: string;
    @state() private swept?: string;
    /** The visit whose picture a pointer is on, lit on its lane. */
    @state() private lit?: string;
    @state() private day?: Day;
    @state() private failed = false;
    @state() private signed = new Map<string, { url: string; at: number }>();
    /** Pictures that didn't load. */
    @state() private broken = new Set<string>();
    private signing = new Set<string>();
    private timer?: number;
    private asked = 0;

    public setConfig(config: CardConfig): void {
        if (!Array.isArray(config.lanes) || !config.lanes.length || config.lanes.some((lane) => !lane?.name || !lane.cameras)) {
            throw new Error("Asetus lanes on luettelo, jonka jokaisella rivillä on name ja cameras.");
        }
        const { rows } = config;
        if (rows != null && !(Number.isInteger(rows) && rows >= ROWS.least && rows <= ROWS.most)) {
            throw new Error(`Asetus rows on kokonaisluku ${ROWS.least}–${ROWS.most}.`);
        }
        this.config = config;
        if (this.hass && this.isConnected) void this.load();
    }

    public getCardSize(): number {
        return Math.ceil(this.height() / 50);
    }

    // Always a whole section, as the card has one layout
    public getGridOptions() {
        return {
            columns: 12,
            min_columns: 12,
            max_columns: 12,
            rows: this.config?.rows ?? ROWS.usual,
            min_rows: ROWS.least,
            max_rows: ROWS.most,
        };
    }

    private height(): number {
        return (this.config?.rows ?? ROWS.usual) * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
    }

    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.aimAll());

    public connectedCallback(): void {
        super.connectedCallback();
        this.resizes?.observe(this);
        this.timer = window.setInterval(this.refresh, REFRESH_MS);
        document.addEventListener("visibilitychange", this.refresh);
        // Put back on the page. The first time, the card starts when it gets its hass.
        if (this.hasUpdated && this.hass) this.start();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.resizes?.disconnect();
        window.clearInterval(this.timer);
        document.removeEventListener("visibilitychange", this.refresh);
        this.hass?.connection?.removeEventListener("ready", this.reconnected);
    }

    // The card reads nothing but names from the states, so the house's other changes don't draw it again.
    protected shouldUpdate(changed: PropertyValues): boolean {
        return !(changed.size === 1 && changed.has("hass") && changed.get("hass"));
    }

    protected willUpdate(changed: PropertyValues): void {
        if (changed.has("hass") && !changed.get("hass") && this.hass) this.start();
    }

    private start(): void {
        this.hass!.connection?.addEventListener("ready", this.reconnected);
        void this.load();
    }

    protected updated(): void {
        this.aimAll();
    }

    /** A past day doesn't change, so only today is asked for again. */
    private readonly refresh = (): void => {
        if (document.visibilityState === "visible" && this.hass && this.config && (this.back === 0 || this.failed)) void this.load();
    };

    /** Home Assistant forgets the addresses it has signed when it restarts. */
    private readonly reconnected = (): void => {
        this.signed = new Map();
        this.signing.clear();
        this.broken = new Set();
        void this.load();
    };

    private async load(): Promise<void> {
        const { hass, config, back } = this;
        if (!hass || !config) return;
        const ask = ++this.asked;
        const start = dayStart(new Date(), back);
        const end = dayStart(new Date(), back - 1);
        const now = Date.now() / 1000;
        const people = config.people ?? [];
        const cameras = config.lanes.flatMap((lane) => Object.keys(lane.cameras));
        const cameraEntity = (camera: string) => `camera.frigate_${camera}`;
        const instance = { instance_id: config.instance ?? "frigate" };
        try {
            const [reviews, objects, history] = await Promise.all([
                this.frigate<Review[]>({ type: "frigate/reviews/get", ...instance, cameras, after: start, before: end, limit: 1000 }),
                // A tracked object can start before the review item it is in.
                this.frigate<TrackedObject[]>({
                    type: "frigate/events/get",
                    ...instance,
                    cameras,
                    labels: ["person", "car"],
                    after: Math.floor(start - MARGIN_S),
                    before: Math.ceil(end),
                    limit: 1000,
                }),
                hass.callWS<Record<string, HistoryState[]>>({
                    type: "history/history_during_period",
                    start_time: new Date((start - MARGIN_S) * 1000).toISOString(),
                    end_time: new Date(Math.min(end + MARGIN_S, now) * 1000).toISOString(),
                    entity_ids: [...people, ...cameras.map(cameraEntity)],
                    minimal_response: true,
                    no_attributes: true,
                    significant_changes_only: false,
                }),
            ]);
            // Another day has been picked meanwhile, or a newer answer is coming.
            if (ask !== this.asked) return;
            const histories = (ids: string[]) => ids.map((id) => history[id] ?? []);
            const until = Math.min(end, now);
            const elsewhere = new Set(config.lanes.filter((lane) => lane.home === false).flatMap((lane) => Object.keys(lane.cameras)));
            const moves = movesOf(Object.fromEntries(people.map((person) => [person, history[person] ?? []])));
            this.day = {
                start,
                end,
                // The reviews that went on over midnight are in both days' answers, and belong to the day they started on.
                visits: visitsOf(
                    reviews.filter((review) => review.start_time >= start),
                    moves,
                    elsewhere,
                    now,
                ),
                objects: new Map(objects.map((object) => [object.id, object])),
                empty: emptyHome(histories(people), start, until),
                outages: config.lanes.map((lane) => outagesOf(histories(Object.keys(lane.cameras).map(cameraEntity)), start, until)),
            };
            this.failed = false;
            // A visit still going on gets its picture only once it is over.
            if (this.broken.size) this.broken = new Set();
        } catch (error) {
            if (ask !== this.asked) return;
            console.warn("camera-day-card:", error);
            this.failed = true;
        }
    }

    /** The integration passes Frigate's answer on as text. */
    private async frigate<T>(message: Record<string, unknown>): Promise<T> {
        const answer = await this.hass!.callWS<T | string>(message);
        return typeof answer === "string" ? (JSON.parse(answer) as T) : answer;
    }

    /** The signed address of a picture, once Home Assistant has given it. */
    private address(path: string): string | undefined {
        const known = this.signed.get(path);
        if (known && Date.now() - known.at < (SIGNED_S / 2) * 1000) return known.url;
        if (this.hass && !this.signing.has(path)) {
            this.signing.add(path);
            this.hass
                .callWS<{ path: string }>({ type: "auth/sign_path", path, expires: SIGNED_S })
                .then(({ path: url }) => (this.signed = new Map(this.signed).set(path, { url, at: Date.now() })))
                .catch(() => (this.broken = new Set(this.broken).add(path)))
                .finally(() => this.signing.delete(path));
        }
        return known?.url;
    }

    /**
     * A visit's picture, on the one it is of. Frigate keeps its snapshots for a shorter time than the visits, and the small
     * picture of the review item stands in for one that is gone.
     */
    private picture(visit: Visit): TemplateResult {
        const base = `/api/frigate/${this.config!.instance ?? "frigate"}`;
        const object = bestObject(visit, this.day!.objects);
        const longest = visit.reviews.reduce((a, b) => ((b.end_time ?? 0) - b.start_time > (a.end_time ?? 0) - a.start_time ? b : a));
        const snapshot = object && `${base}/snapshot/${object.id}?crop=0&bbox=0&timestamp=0&height=${PICTURE_PX}`;
        const path = [snapshot, `${base}/clips/review/thumb-${longest.camera}-${longest.id}.webp`].find(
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

    private step(by: number): void {
        this.back -= by;
        this.day = undefined;
        this.failed = false;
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

    private choose(kind: Kind): void {
        this.kind = kind;
        this.home();
    }

    private of(kind: Kind): Visit[] {
        return this.day?.visits.filter((visit) => visit.kind === kind) ?? [];
    }

    private cameraName(camera: string): string {
        return this.config!.lanes.map((lane) => lane.cameras[camera]).find(Boolean) ?? camera;
    }

    private isAlone(visit: Visit): boolean {
        const elsewhere = this.config!.lanes.some((lane) => lane.home === false && visit.camera in lane.cameras);
        return visit.kind === "person" && !elsewhere && this.day!.empty.some(([from, to]) => visit.start >= from && visit.start < to);
    }

    /** The visits marked on the lanes: the chosen kind's, and among the people the household's own too. */
    private marked(): Visit[] {
        return this.kind === "person" ? [...this.of("person"), ...this.of("own")] : this.of(this.kind);
    }

    /** The marked visit nearest the pointer. */
    private sweep(event: PointerEvent): void {
        const day = this.day;
        const track = this.renderRoot.querySelector(".track")?.getBoundingClientRect();
        if (!day || !track) return;
        const visits = this.marked();
        const at = day.start + ((event.clientX - track.left) / track.width) * (day.end - day.start);
        const gap = (visit: Visit) => Math.abs(visit.start - at);
        this.swept = visits.length ? visits.reduce((a, b) => (gap(b) < gap(a) ? b : a)).key : undefined;
    }

    private readonly sweeping = {
        // A mouse sweeps without a button down. What a press ends on stays enlarged, as a lifted finger has no place to be.
        move: (event: PointerEvent) => this.sweep(event),
        up: (event: PointerEvent) => {
            this.sweep(event);
            if (this.swept) this.open = this.swept;
        },
        end: () => (this.swept = undefined),
    };

    protected render(): TemplateResult | typeof nothing {
        const { config, day } = this;
        if (!config || !this.hass) return nothing;
        const title = config.title ?? "Kamerat";
        const last = Math.max(1, config.days ?? DAYS) - 1;
        const height = this.layout === "grid" ? "100%" : `${this.height()}px`;
        const arrow = (by: number, icon: string, label: string, disabled: boolean) =>
            html`<button class="round" ?disabled=${disabled} aria-label=${label} title=${label} @click=${() => this.step(by)}>
                <ha-icon icon=${icon}></ha-icon>
            </button>`;
        return html`<ha-card style="height: ${height}">
            <div class="look-header">
                <span class="look-disc"><ha-icon icon=${config.icon ?? "mdi:cctv"}></ha-icon></span>
                <span class="look-title" title=${title}>${title}</span>
                <div class="stepper">
                    ${arrow(-1, "mdi:chevron-left", "Edellinen päivä", this.back >= last)}
                    <span class="date">${dayName(new Date(), this.back)}</span>
                    ${arrow(1, "mdi:chevron-right", "Seuraava päivä", this.back === 0)}
                </div>
            </div>
            <div class="stage">${day ? this.renderStage() : this.failed ? this.renderFailure() : nothing}</div>
            <div class="look-pills">
                ${KINDS.map(
                    ({ kind, name }) =>
                        html`<button
                            class="look-pill ${kind === this.kind ? "on" : ""}"
                            aria-pressed=${kind === this.kind ? "true" : "false"}
                            @click=${() => this.choose(kind)}
                        >
                            ${name}
                        </button>`,
                )}
            </div>
            ${this.renderLanes()}
        </ha-card>`;
    }

    private renderFailure(): TemplateResult {
        return problem("unavailable", "Tiedot eivät ole juuri nyt saatavilla");
    }

    private renderStage(): TemplateResult {
        const enlarged = this.day!.visits.find((visit) => visit.key === (this.swept ?? this.open));
        if (enlarged) return this.renderEnlarged(enlarged);
        const visits = this.of(this.kind);
        if (!visits.length) return nothingToShow("mdi:check", KINDS.find(({ kind }) => kind === this.kind)!.none, { middle: true });
        return this.renderMosaic(visits);
    }

    private renderEnlarged(visit: Visit): TemplateResult {
        const visits = this.of(visit.kind);
        const index = visits.indexOf(visit);
        const name = (person: string) => String(this.hass!.states[person]?.attributes.friendly_name ?? person);
        const moves = visit.moves.map((move) => `${name(move.person)} ${move.home ? "tuli" : "lähti"}`).join(", ");
        const note = moves || (this.isAlone(visit) ? "Ketään ei kotona" : "");
        const go = (to: Visit | undefined, place: string, icon: string, label: string) =>
            to
                ? html`<button class="round over ${place}" aria-label=${label} title=${label} @click=${() => (this.open = to.key)}>
                      <ha-icon icon=${icon}></ha-icon>
                  </button>`
                : nothing;
        return html`${this.picture(visit)}
            <div class="notes">
                <span class="plate">${clock(visit.start)} ${this.cameraName(visit.camera)}</span>
                ${note ? html`<span class="plate ${moves ? "quiet" : "alone"}" title=${note}>${note}</span>` : nothing}
            </div>
            ${
                this.swept
                    ? nothing
                    : html`${go(visits[index + 1], "earlier", "mdi:chevron-left", "Edellinen kuva")}
                          ${go(visits[index - 1], "later", "mdi:chevron-right", "Seuraava kuva")}
                          <button
                              class="round over corner"
                              aria-label="Kaikki kuvat"
                              title="Kaikki kuvat"
                              @click=${() => (this.open = undefined)}
                          >
                              <ha-icon icon="mdi:view-grid-outline"></ha-icon>
                          </button>`
            }`;
    }

    private renderMosaic(visits: Visit[]): TemplateResult {
        // A page can run out as the day is asked for again.
        const page = pageOf(visits, this.page).shown.length ? this.page : 0;
        const { shown, left } = pageOf(visits, page);
        const [columns, rows, wide = 1, high = 1] = GRID[shown.length + (left.length ? 1 : 0)]!;
        const named = new Set(visits.map((visit) => visit.camera)).size > 1;
        return html`<div
                class="mosaic ${this.kind === "own" ? "faint" : ""}"
                style="grid-template-columns: repeat(${columns}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr))"
            >
                ${shown.map(
                    (visit, index) =>
                        html`<button
                            class="tile ${visit.key === this.lit ? "lit" : ""}"
                            style=${index === 0 ? `grid-column: span ${wide}; grid-row: span ${high}` : nothing}
                            aria-label="${this.cameraName(visit.camera)} ${clock(visit.start)}"
                            @pointerenter=${() => (this.lit = visit.key)}
                            @pointerleave=${() => (this.lit = undefined)}
                            @click=${() => (this.open = visit.key)}
                        >
                            ${this.picture(visit)}
                            <span class="plate ${this.isAlone(visit) ? "alone" : ""}"
                                >${clock(visit.start)}${named ? html`<span class="camera"> ${this.cameraName(visit.camera)}</span>` : nothing}</span
                            >
                        </button>`,
                )}
                ${
                    left.length
                        ? html`<button class="tile rest" aria-label="Näytä ${left.length} muuta" @click=${() => (this.page = page + 1)}>
                              ${this.picture(left[0]!)}<span class="count">+${left.length}</span>
                          </button>`
                        : nothing
                }
            </div>
            ${
                page
                    ? html`<button class="round over corner" aria-label="Uudemmat" title="Uudemmat" @click=${() => (this.page = page - 1)}>
                          <ha-icon icon="mdi:chevron-left"></ha-icon>
                      </button>`
                    : nothing
            }`;
    }

    private renderLanes(): TemplateResult {
        const { day } = this;
        const { lanes } = this.config!;
        const lit = this.swept ?? this.open ?? this.lit;
        const share = (time: number) => ((time - day!.start) / (day!.end - day!.start)) * 100;
        const spans = (list: Span[], kind: string) =>
            list.map(([from, to]) => html`<i class=${kind} style="left: ${share(from)}%; width: ${share(to) - share(from)}%"></i>`);
        const marks = (visits: Visit[]) =>
            visits.map(
                (visit) =>
                    html`<i
                        class="mark ${visit.kind === this.kind ? "" : "dim"} ${visit.key === lit ? "lit" : ""}"
                        style="left: ${share(visit.start)}%"
                    ></i>`,
            );
        const marked = this.marked();
        return html`<div
            class="lanes"
            @pointerdown=${this.sweeping.move}
            @pointermove=${this.sweeping.move}
            @pointerup=${this.sweeping.up}
            @pointerleave=${this.sweeping.end}
            @pointercancel=${this.sweeping.end}
        >
            ${lanes.map(
                (lane, index) =>
                    html`<span class="name" title=${lane.name}>${lane.name}</span>
                        <div class="track">
                            ${
                                day
                                    ? html`${lane.home === false ? nothing : spans(day.empty, "empty")}${spans(day.outages[index]!, "down")}${marks(
                                          marked.filter((visit) => visit.camera in lane.cameras),
                                      )}`
                                    : nothing
                            }
                        </div>`,
            )}
            <div class="axis">${[0, 6, 12, 18, 24].map((hour) => html`<span style="left: ${(hour / 24) * 100}%">${hour}</span>`)}</div>
            <div class="key"><span class="empty">Ketään ei kotona</span><span class="down">Kamera poissa</span></div>
        </div>`;
    }

    static styles: CSSResultGroup = [
        lookHeader,
        lookPills,
        lookMessage,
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
            .tile:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: -2px;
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

            .plate.alone {
                color: var(--warning-color, #ffa600);
            }

            .notes {
                position: absolute;
                inset: auto 6px 6px;
                display: flex;
                justify-content: space-between;
                gap: 6px;
                pointer-events: none;
            }

            .notes .plate:first-child {
                flex: none;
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

            /* A name cut to its first letters tells nothing, and the lanes tell the place too */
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

            .faint img {
                filter: saturate(0.35) brightness(0.75);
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

            .lanes {
                display: grid;
                grid-template-columns: fit-content(80px) minmax(0, 1fr);
                align-items: center;
                gap: 3px 8px;
                font-size: 12px;
                line-height: 14px;
                color: var(--secondary-text-color);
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
                background: var(--primary-text-color);
            }

            .track .dim {
                top: 3px;
                bottom: 3px;
                background: color-mix(in srgb, var(--secondary-text-color) 60%, transparent);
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
                grid-column: 1 / -1;
                display: flex;
                gap: 14px;
                font-size: 11px;
                white-space: nowrap;
            }

            .key span::before {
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
                    background: var(--card-background-color, #fff);
                }

                .tile:hover::after {
                    box-shadow: inset 0 0 0 2px var(--primary-text-color);
                }
            }
        `,
    ];
}

if (!customElements.get("camera-day-card")) {
    customElements.define("camera-day-card", CameraDayCard);
    console.info(`camera-day-card ${__CARD_VERSION__}`);
}
