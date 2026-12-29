export function formatTimeRangeParts(
    startDate: Date,
    endDate: Date,
    locale: string
): { started: string; ended: string } {
    return {
        started: startDate.toLocaleString(locale, { timeZoneName: "short" }),
        ended: endDate.toLocaleString(locale, { timeZoneName: "short" })
    }
}
