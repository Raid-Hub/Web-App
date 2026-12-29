export class SessionRefetchDelay {
    // The floor bounds a device clock running ahead, where every fresh token looks expired.
    static readonly MIN_MS = 60_000
    // Browser timers overflow above this and fire immediately.
    static readonly MAX_MS = 2 ** 31 - 1
    private static readonly LEAD_MS = 30_000

    static untilExpiry(expiries: readonly (string | undefined)[], now: number): number {
        const delay =
            Math.min(...expiries.map(expiry => Date.parse(expiry ?? ""))) - now - this.LEAD_MS
        if (Number.isNaN(delay)) return this.MIN_MS
        return Math.min(Math.max(delay, this.MIN_MS), this.MAX_MS)
    }
}
