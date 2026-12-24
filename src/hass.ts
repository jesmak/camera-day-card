/** The little of Home Assistant a card needs, so the unmaintained custom-card-helpers isn't a dependency. */

export interface HassEntity {
    entity_id: string;
    state: string;
    attributes: Record<string, unknown>;
}

/** One part of an entity's name, as `formatEntityName` puts them together. */
interface NamePart {
    type: "entity" | "device" | "area" | "floor";
}

/** An entity's registry entry as the frontend holds it, without its unique ID. */
interface RegistryEntity {
    entity_id: string;
    device_id?: string | null;
    platform?: string;
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    entities?: Record<string, RegistryEntity | undefined>;
    language?: string;
    /**
     * `time_zone` is the user's choice between the browser's zone and the server's, `time_format` their choice of a 12- or
     * 24-hour clock, or the language's own, or the system's.
     */
    locale?: { language?: string; time_zone?: "local" | "server"; time_format?: "language" | "system" | "12" | "24" };
    config?: { time_zone?: string };
    /** false while the connection is lost. */
    connected?: boolean;
    callWS<T>(message: Record<string, unknown>): Promise<T>;
    /** An entity's name from its device's and its own, since Home Assistant 2026.11. */
    formatEntityName?(state: HassEntity, parts: NamePart[]): string;
    connection?: {
        addEventListener(event: "ready", listener: () => void): void;
        removeEventListener(event: "ready", listener: () => void): void;
    };
}

export interface LovelaceCardConfig {
    type: string;
    [key: string]: unknown;
}

/** A camera's name is its device's, as Frigate's camera entity has none of its own. A person has no device. */
export function entityName(hass: HomeAssistant | undefined, id: string): string {
    const state = hass?.states[id];
    if (!state) return id;
    const name =
        hass?.formatEntityName?.(state, [{ type: "device" }]) ||
        hass?.formatEntityName?.(state, [{ type: "entity" }]) ||
        state.attributes.friendly_name;
    return typeof name === "string" && name ? name : id;
}
