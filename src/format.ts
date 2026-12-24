/** Times and dates as the viewer reads them. */
import type { HomeAssistant } from "./hass";
import { Zone } from "./zone";

/** The viewer's language, time zone and clock. Times are in seconds, as Frigate gives them. */
export class Viewer {
    public readonly zone: Zone;
    /** Whether the clock has 12 hours. */
    private readonly half: boolean;
    private readonly formats = new Map<string, Intl.DateTimeFormat>();

    public constructor(
        public readonly language: string,
        hass: HomeAssistant | undefined,
    ) {
        this.zone = new Zone(hass?.locale?.time_zone === "server" ? hass.config?.time_zone : undefined);
        const choice = hass?.locale?.time_format;
        // "system" follows the browser's own locale, as Home Assistant itself does, not the language Home Assistant is in.
        const own = () => new Intl.DateTimeFormat(choice === "system" ? undefined : language, { hour: "numeric" }).resolvedOptions().hour12;
        this.half = choice === "12" || (choice !== "24" && own() === true);
    }

    /** The formatter is kept, as making one costs far more than using it. */
    private write(milliseconds: number, options: Intl.DateTimeFormatOptions, timeZone = this.zone.name): string {
        const key = JSON.stringify({ ...options, timeZone });
        let format = this.formats.get(key);
        if (!format) this.formats.set(key, (format = new Intl.DateTimeFormat(this.language, { ...options, timeZone })));
        return format.format(milliseconds);
    }

    /** "14.21" in Finnish, "2:21 PM" in English. */
    public clock(time: number): string {
        return this.write(time * 1000, { hour: "numeric", minute: "2-digit", hourCycle: this.half ? "h12" : "h23" });
    }

    /** An hour on the timelines' scale, "12" or "12 PM". A day's last hour is 24, or midnight again. */
    public hour(hour: number): string {
        return this.half ? this.write(Date.UTC(2000, 0, 1, hour), { hour: "numeric", hourCycle: "h12" }, "UTC") : String(hour);
    }

    /** "ma 18.5." in Finnish, "Mon 5/18" in English. */
    public date(time: number): string {
        const [weekday, day] = [{ weekday: "short" } as const, { day: "numeric", month: "numeric" } as const].map((options) =>
            this.write(time * 1000, options),
        );
        return `${weekday} ${day}`;
    }

    /** The start and the end of the day `back` days ago. */
    public day(now: number, back: number): { start: number; end: number } {
        const day = this.zone.day(now * 1000) - back;
        return { start: this.zone.at(day) / 1000, end: this.zone.at(day + 1) / 1000 };
    }
}
