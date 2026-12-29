import { afterEach, beforeEach, describe, expect, setSystemTime, test } from "bun:test"
import {
    compactTimeSince,
    formattedTimeSince,
    toCustomDateString,
    toCustomDateTimeString,
    toMediumDateString,
    toTimeOfDayString,
    toTimestampString
} from "./dates"

const NOW = new Date("2025-06-15T12:00:00Z")
const secondsAgo = (seconds: number) => new Date(NOW.getTime() - seconds * 1000)

beforeEach(() => {
    process.env.TZ = "UTC"
    setSystemTime(NOW)
})

afterEach(() => {
    setSystemTime()
})

describe("toCustomDateString", () => {
    test("prints the long date in the requested locale", () => {
        expect(toCustomDateString(new Date("2025-01-05T12:00:00Z"), "en-US")).toBe(
            "January 5, 2025"
        )
        expect(toCustomDateString(new Date("2025-01-05T12:00:00Z"), "de-DE")).toBe("5. Januar 2025")
    })

    test("an explicit time zone moves the calendar day instead of using the runtime zone", () => {
        const justAfterMidnightUtc = new Date("2025-01-01T00:30:00Z")
        expect(toCustomDateString(justAfterMidnightUtc, "en-US", "UTC")).toBe("January 1, 2025")
        expect(toCustomDateString(justAfterMidnightUtc, "en-US", "America/New_York")).toBe(
            "December 31, 2024"
        )
    })
})

describe("toCustomDateTimeString", () => {
    test("shows date and time together, which the old toLocaleTimeString name hid", () => {
        const date = new Date("2025-03-04T15:07:09Z")
        expect(toCustomDateTimeString(date, "en-US")).toBe("3/4/2025, 3:07 PM")
        expect(toCustomDateTimeString(date, "de-DE")).toBe("4.3.2025, 15:07")
    })
})

describe("date helpers used by public pages", () => {
    const date = new Date("2025-03-04T15:07:09Z")

    test("medium date follows locale word order", () => {
        expect(toMediumDateString(date, "en-US")).toBe("Mar 4, 2025")
        expect(toMediumDateString(date, "en-GB")).toBe("4 Mar 2025")
    })

    test("time of day and timestamp carry the zone name for status banners", () => {
        expect(toTimeOfDayString(date, "en-US")).toBe("3:07 PM UTC")
        expect(toTimestampString(date, "en-US")).toBe("3/4/2025, 3:07:09 PM UTC")
    })
})

describe("formattedTimeSince", () => {
    test("reads naturally in the given locale across unit boundaries", () => {
        expect(formattedTimeSince(secondsAgo(0), "en-US")).toBe("now")
        expect(formattedTimeSince(secondsAgo(59), "en-US")).toBe("59 seconds ago")
        expect(formattedTimeSince(secondsAgo(60), "en-US")).toBe("1 minute ago")
        expect(formattedTimeSince(secondsAgo(3600), "en-US")).toBe("1 hour ago")
        expect(formattedTimeSince(secondsAgo(86400), "en-US")).toBe("yesterday")
        expect(formattedTimeSince(secondsAgo(86400 * 60), "en-US")).toBe("2 months ago")
        expect(formattedTimeSince(secondsAgo(31536000 * 2), "en-US")).toBe("2 years ago")
    })

    test("a future timestamp reads as upcoming, not as a negative past", () => {
        expect(formattedTimeSince(secondsAgo(-7200), "en-US")).toBe("in 2 hours")
    })

    test("uses the locale's wording", () => {
        expect(formattedTimeSince(secondsAgo(7200), "de-DE")).toBe("vor 2 Stunden")
    })
})

describe("compactTimeSince", () => {
    const englishRelative = new Intl.RelativeTimeFormat("en", {
        numeric: "always",
        style: "narrow"
    })

    test("stays in seconds up to 100, then switches to minutes", () => {
        expect(compactTimeSince(secondsAgo(100), "en")).toBe(englishRelative.format(-100, "second"))
        expect(compactTimeSince(secondsAgo(101), "en")).toBe(englishRelative.format(-1, "minute"))
    })

    test("minutes run to 60 and hours to 48 before the next unit takes over", () => {
        expect(compactTimeSince(secondsAgo(60 * 60), "en")).toBe(
            englishRelative.format(-60, "minute")
        )
        expect(compactTimeSince(secondsAgo(61 * 60), "en")).toBe(englishRelative.format(-1, "hour"))
        expect(compactTimeSince(secondsAgo(48 * 3600), "en")).toBe(
            englishRelative.format(-48, "hour")
        )
        expect(compactTimeSince(secondsAgo(49 * 3600), "en")).toBe(
            englishRelative.format(-2, "day")
        )
    })

    test("days run to 28, then weeks, then years with leftover weeks", () => {
        expect(compactTimeSince(secondsAgo(28 * 86400), "en")).toBe(
            englishRelative.format(-28, "day")
        )
        expect(compactTimeSince(secondsAgo(29 * 86400), "en")).toBe(
            englishRelative.format(-4, "week")
        )
        expect(compactTimeSince(secondsAgo(400 * 86400), "en")).toBe(
            englishRelative.format(-57, "week")
        )
    })

    test("uses localized relative units and wording", () => {
        const spanish = new Intl.RelativeTimeFormat("es", { numeric: "always", style: "narrow" })
        expect(compactTimeSince(secondsAgo(101), "es")).toBe(spanish.format(-1, "minute"))
        expect(compactTimeSince(secondsAgo(101), "es")).not.toContain("ago")
    })
})
