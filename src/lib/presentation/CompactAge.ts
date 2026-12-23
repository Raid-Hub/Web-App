export type CompactAgeValue =
    | { unit: "seconds" | "minutes" | "hours" | "days" | "weeks"; count: number }
    | { unit: "yearsWeeks"; years: number; weeks: number }

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY

/** Picks the unit a compact "time ago" label uses, so every language words the same unit choice. */
export class CompactAge {
    static measure(elapsedMs: number): CompactAgeValue {
        const seconds = Math.floor(elapsedMs / SECOND)
        if (seconds <= 100) return { unit: "seconds", count: seconds }

        const minutes = Math.floor(elapsedMs / MINUTE)
        if (minutes <= 60) return { unit: "minutes", count: minutes }

        const hours = Math.floor(elapsedMs / HOUR)
        if (hours <= 48) return { unit: "hours", count: hours }

        const days = Math.floor(elapsedMs / DAY)
        if (days <= 28) return { unit: "days", count: days }

        const weeks = Math.floor(elapsedMs / WEEK)
        const years = Math.floor(weeks / 52)
        return years > 0
            ? { unit: "yearsWeeks", years, weeks: weeks - years * 52 }
            : { unit: "weeks", count: weeks }
    }
}
