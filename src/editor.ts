/**
 * The card's visual editor, in one column in the order the card is read: the header, the cameras and the household, the
 * parts shown with their own settings, and the types Frigate has for the cameras chosen. Home Assistant's own forms draw
 * the fields. Only what differs from the defaults is written.
 */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import {
    Typing,
    editorHelperStyle,
    editorList,
    editorListStyle,
    editorTools,
    helperOf,
    hiddenOf,
    shownField,
    shownOf,
    typedOnly,
} from "./editor-parts";
import { entityName } from "./hass";
import type { HomeAssistant } from "./hass";
import { OWN, defaultsOf, findSources, kindName, kindsOf, labelsOf, settingsOf } from "./kinds";
import type { Kind, OrderedLabel, Source } from "./kinds";
import { browserLanguage, translate } from "./localize/localize";
import { lookSwitch, slideSwitch } from "./look";
import { DAYS, DEFAULT_ICON, PARTS, PICTURE_ROWS, camerasOf, iconOf, shows, wrongOption } from "./types";
import type { CameraConfig, CameraDayCardConfig, KindConfig, Part } from "./types";

type FormData = Record<string, unknown>;
type Schema = Record<string, unknown>[];

const HEADER: Schema = [
    { name: "title", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
];
const PEOPLE: Schema = [{ name: "people", selector: { entity: { multiple: true, filter: { domain: "person" } } } }];
/** The fields typed into, whose changes wait for typing to pause. */
const TEXTS = ["title", "name", "timeline", "days", "picture_rows"];

const steps = (name: string, { least, most }: { least: number; most: number }, mode: "box" | "slider") => ({
    name,
    selector: { number: { min: least, max: most, step: 1, mode } },
});

/** An object without what is empty, or the same as its default. */
function tidied<T extends object>(value: T, defaults: Partial<T> = {}): T {
    const kept = Object.entries(value).filter(
        ([name, given]) => given != null && given !== "" && given !== (defaults as Record<string, unknown>)[name],
    );
    return Object.fromEntries(kept) as T;
}

export class CameraDayCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: CameraDayCardConfig = { type: "custom:camera-day-card" };
    /** The camera and the type whose settings are open. */
    @state() private camera?: number;
    @state() private kind?: string;
    @state() private sources = new Map<string, Source>();
    /** The cameras Frigate was last asked about, and the entity registry they were looked for in, which can come late. */
    private asked?: { cameras: string; entities: HomeAssistant["entities"] };
    private readonly typing = new Typing(this, () => this.send());
    /** What the number boxes have while they are typed into, as an emptied one would get its default back at once. */
    @state() private typed: { days?: unknown; picture_rows?: unknown } = {};

    public constructor() {
        super();
        this.addEventListener("focusout", () => (this.typed = {}));
    }

    /** An option the form can't show sends Home Assistant to the YAML editor instead. */
    public setConfig(config: CameraDayCardConfig): void {
        const wrong = wrongOption(config);
        if (wrong) throw new Error(this.text("common.wrong_option").replace("{option}", wrong));
        this.config = config;
    }

    protected willUpdate(): void {
        if (!this.hass) return;
        const cameras = camerasOf(this.config);
        const asked = { cameras: cameras.map(({ entity }) => entity).join(), entities: this.hass.entities };
        if (asked.cameras === this.asked?.cameras && asked.entities === this.asked.entities) return;
        this.asked = asked;
        findSources(this.hass, cameras).then(
            (sources) => {
                if (asked === this.asked) this.sources = sources;
            },
            (error) => console.warn("camera-day-card:", error),
        );
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    private readonly text = (key: string): string => translate(this.language(), key);

    /** Takes a change into the configuration and tells Home Assistant of it. */
    private commit(config: CameraDayCardConfig, typed = false): void {
        this.config = config;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    /** Sets options of the card, or takes out the ones that are undefined. */
    private set(options: Partial<CameraDayCardConfig>, typed = false): void {
        const config = Object.fromEntries(Object.entries({ ...this.config, ...options }).filter(([, value]) => value !== undefined));
        this.commit(config as CameraDayCardConfig, typed);
    }

    private form(data: FormData, schema: Schema, changed: (value: FormData) => void): TemplateResult {
        return html`<ha-form
            .hass=${this.hass}
            .data=${data}
            .schema=${schema}
            .computeLabel=${({ name }: { name: string }) => this.text(`editor.${name}`)}
            .computeHelper=${({ name }: { name: string }) => helperOf(this.text, name, this.text("common.title"))}
            @value-changed=${(event: CustomEvent<{ value: FormData }>) => {
                event.stopPropagation();
                changed(event.detail.value);
            }}
        ></ha-form>`;
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const { config } = this;
        const parts = {
            shown: shownOf(PARTS, config.hide),
            days: config.days ?? DAYS.usual,
            picture_rows: config.picture_rows ?? PICTURE_ROWS.usual,
            ...this.typed,
        };
        const schema = [
            shownField(PARTS, (part) => this.text(`editor.part_${part}`)),
            ...(shows(config, "days") ? [steps("days", DAYS, "box")] : []),
            steps("picture_rows", PICTURE_ROWS, "slider"),
        ];
        return html`${this.form({ title: config.title, icon: iconOf(config) }, HEADER, (value) => this.setHeader(value))}
            ${this.renderCameras()}
            ${this.form({ people: config.people ?? [] }, PEOPLE, ({ people }) =>
                this.set({ people: (people as string[] | undefined)?.length ? (people as string[]) : undefined }),
            )}
            <div class="parts">${this.form(parts, schema, (value) => this.setParts(value, parts))}</div>
            ${this.renderKinds()}`;
    }

    private setHeader({ title, icon }: FormData): void {
        const header = {
            // One set empty in YAML hides it, and stays until it is typed over.
            title: title === this.config.title ? (title as string) : (title as string) || undefined,
            // Left out, the icon is the default, so none is written as empty.
            icon: icon === DEFAULT_ICON ? undefined : ((icon as string) ?? ""),
        };
        this.set(header, typedOnly({ ...this.config, ...header }, this.config, TEXTS));
    }

    private setParts(value: FormData, before: FormData): void {
        const { shown, days, picture_rows } = value;
        if (days !== before.days) this.typed = { ...this.typed, days };
        if (picture_rows !== before.picture_rows) this.typed = { ...this.typed, picture_rows };
        const hide = hiddenOf(PARTS, PARTS, shown as string[], this.config.hide) as Part[];
        // A number typed into the box can be past its limits, which the card would refuse.
        const usual = (value: unknown, limits: typeof DAYS) => {
            const number = Math.min(Math.max(Math.round(Number(value) || limits.usual), limits.least), limits.most);
            return number === limits.usual ? undefined : number;
        };
        this.set(
            { hide: hide.length ? hide : undefined, days: usual(days, DAYS), picture_rows: usual(picture_rows, PICTURE_ROWS) },
            typedOnly(value, before, TEXTS),
        );
    }

    // ---- The cameras ----

    private cameras(): CameraConfig[] {
        return (this.config.cameras ?? []).map((camera) => (typeof camera === "string" ? { entity: camera } : camera));
    }

    private renderCameras(): TemplateResult {
        const cameras = this.cameras();
        const tools = { up: this.text("editor.up"), down: this.text("editor.down"), remove: this.text("editor.remove") };
        return editorList(
            cameras.map((camera, index) => ({
                icon: "mdi:cctv",
                title: camera.name?.trim() || (camera.entity ? entityName(this.hass, camera.entity) : this.text("editor.camera_new")),
                sub: camera.timeline?.trim() || undefined,
                open: this.camera === index,
                toggle: () => (this.camera = this.camera === index ? undefined : index),
                tools: editorTools(
                    index,
                    cameras.length,
                    tools,
                    (by) => this.moveCamera(index, by),
                    () => this.removeCamera(index),
                ),
                form: () => this.renderCamera(cameras, index),
            })),
            { heading: this.text("editor.cameras"), none: this.text("editor.cameras_none"), add: this.text("editor.camera_add") },
            () => {
                this.camera = cameras.length;
                this.set({ cameras: [...cameras, { entity: "" }] });
            },
        );
    }

    private renderCamera(cameras: CameraConfig[], index: number): TemplateResult {
        const camera = cameras[index]!;
        const others = cameras.filter((_, i) => i !== index).map(({ entity }) => entity);
        const schema: Schema = [
            {
                name: "entity",
                required: true,
                selector: { entity: { filter: { domain: "camera", integration: "frigate" }, exclude_entities: others } },
            },
            { name: "name", selector: { text: {} } },
            ...(shows(this.config, "timelines") ? [{ name: "timeline", selector: { text: {} } }] : []),
            ...(this.config.people?.length ? [{ name: "home", selector: { boolean: {} } }] : []),
        ];
        return this.form({ ...camera, home: camera.home !== false }, schema, (value) => {
            const after = { ...tidied(value as unknown as CameraConfig, { home: true }), entity: (value.entity as string) ?? "" };
            this.set({ cameras: cameras.map((other, i) => (i === index ? after : other)) }, typedOnly(after, camera, TEXTS));
        });
    }

    private moveCamera(index: number, by: number): void {
        const cameras = this.cameras();
        const target = index + by;
        [cameras[index], cameras[target]] = [cameras[target]!, cameras[index]!];
        if (this.camera === index) this.camera = target;
        else if (this.camera === target) this.camera = index;
        this.set({ cameras });
    }

    private removeCamera(index: number): void {
        if (this.camera === index) this.camera = undefined;
        else if (this.camera !== undefined && this.camera > index) this.camera -= 1;
        this.set({ cameras: this.cameras().filter((_, i) => i !== index) });
    }

    // ---- The types ----

    /** The types as the shared lists are drawn, each icon in its own colour. None is added by hand, as Frigate has them. */
    private renderKinds(): TemplateResult {
        const labels = this.sources.size ? labelsOf(this.sources.values(), this.hass!.states, !!this.config.people?.length) : [];
        const kinds = kindsOf(labels, this.config.kinds);
        const pills = shows(this.config, "kinds");
        return html`<div class="editor-list">
                <div class="editor-heading">${this.text("editor.kinds")}<span>${kinds.length}</span></div>
                ${
                    kinds.length
                        ? kinds.map((kind, index) => this.renderKind(kind, labels[index]!, index, pills))
                        : html`<div class="editor-none">${this.text("editor.kinds_none")}</div>`
                }
            </div>
            ${kinds.length ? html`<div class="editor-helper">${this.text(pills ? "editor.kinds_helper" : "editor.kinds_helper_fixed")}</div>` : nothing}`;
    }

    private renderKind(kind: Kind, label: OrderedLabel, index: number, pills: boolean): TemplateResult {
        const open = this.kind === kind.label;
        const name = kindName(this.language(), kind.label);
        const defaults = defaultsOf(label.label, label.sound, index === 0);
        return html`<div class="editor-item ${open ? "open" : ""}">
                <button
                    class="editor-pick"
                    aria-expanded=${open ? "true" : "false"}
                    @click=${() => (this.kind = open ? undefined : kind.label)}
                >
                    <span class="editor-icon"><ha-icon icon=${kind.icon} style="color: ${kind.color}"></ha-icon></span>
                    <span class="editor-text"
                        ><b>${name}</b>${pills && !kind.offered ? html`<small>${this.text("editor.kind_hidden")}</small>` : nothing}</span
                    >
                    <ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>
                </button>
                ${slideSwitch(
                    kind.shown,
                    this.text("editor.kind_shown").replace("{name}", () => name),
                    () => this.setKind(kind.label, { shown: !kind.shown }, defaults),
                )}
            </div>
            ${open ? html`<div class="editor-item-form">${this.renderKindForm(label, index, pills, defaults)}</div>` : nothing}`;
    }

    private renderKindForm(label: OrderedLabel, index: number, pills: boolean, defaults: Required<KindConfig>): TemplateResult {
        const settings: FormData = { ...settingsOf(label, index, this.config.kinds) };
        const named = [{ value: "primary-text", label: this.text("editor.color_text"), display_color: "var(--primary-text-color)" }];
        const schema: Schema = [
            { name: "icon", selector: { icon: {} } },
            { name: "color", selector: { ui_color: { default_color: defaults.color, extra_options: named } } },
            ...(pills ? [{ name: "offered", selector: { boolean: {} } }] : []),
            // The household's are the people's.
            ...(label.label === OWN ? [] : [{ name: "alerts_only", selector: { boolean: {} } }]),
        ];
        // Only what the form shows, as it hands all it is given back to be written.
        const data = Object.fromEntries(schema.map(({ name }) => [name, settings[name as string]]));
        return this.form(data, schema, (value) => this.setKind(label.label, value, defaults));
    }

    /** Writes a type's settings, those at their defaults left out, and the type with them when none is left. */
    private setKind(label: string, value: KindConfig, defaults: Required<KindConfig>): void {
        const kinds = { ...this.config.kinds };
        const kind = tidied<KindConfig>({ ...kinds[label], ...value }, defaults);
        if (Object.keys(kind).length) kinds[label] = kind;
        else delete kinds[label];
        this.set({ kinds: Object.keys(kinds).length ? kinds : undefined });
    }

    static styles = [
        editorListStyle,
        editorHelperStyle,
        lookSwitch,
        css`
            .parts {
                margin-top: 24px;
            }

            .editor-item .look-switch {
                margin: 0 8px;
            }

            .editor-icon ha-icon {
                display: flex;
            }
        `,
    ];
}

if (!customElements.get("camera-day-card-editor")) customElements.define("camera-day-card-editor", CameraDayCardEditor);
