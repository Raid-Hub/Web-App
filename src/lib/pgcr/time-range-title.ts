export function formatTimeRangeParts(
    startDate: Date,
    endDate: Date
): { started: string; ended: string } {
    return {
        started: startDate.toLocaleString(undefined, { timeZoneName: "short" }),
        ended: endDate.toLocaleString(undefined, { timeZoneName: "short" })
    }
}
