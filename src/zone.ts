/** The calendar days of a time zone, or of the browser's own when none is named. */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export class Zone {
    private readonly format?: Intl.DateTimeFormat;

    public constructor(public readonly name?: string) {
        if (name) {
            this.format = new Intl.DateTimeFormat("en", {
                timeZone: name,
                hourCycle: "h23",
                year: "numeric",
                month: "numeric",
                day: "numeric",
                hour: "numeric",
                minute: "numeric",
                second: "numeric",
            });
        }
    }

    /** How far the zone's clock is ahead of UTC at a moment. */
    private offset(time: number): number {
        if (!this.format) return -new Date(time).getTimezoneOffset() * 60_000;
        const parts = this.format.formatToParts(time);
        const part = (type: string) => Number(parts.find((entry) => entry.type === type)?.value);
        const clock = Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"), part("second"));
        return clock - Math.floor(time / 1000) * 1000;
    }

    /** The calendar day a moment is on, as a number that grows by one a day. */
    public day(time: number): number {
        return Math.floor((time + this.offset(time)) / DAY);
    }

    /** The moment the zone's clock shows an hour of a calendar day, so a day starts at its hour 0 and ends at 24. */
    public at(day: number, hour = 0): number {
        const clock = day * DAY + hour * HOUR;
        const first = clock - this.offset(clock);
        // The clock may be changed between the first guess and the moment itself.
        const second = clock - this.offset(first);
        // An hour the clock skips, which can be the midnight a day starts at, comes when the clock is changed.
        return this.offset(second) === this.offset(first) ? second : Math.max(first, second);
    }
}
