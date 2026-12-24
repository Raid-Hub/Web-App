import { describe, expect, test } from "bun:test"
import { SessionRefetchDelay } from "./SessionRefetchDelay"

const now = Date.parse("2026-01-01T00:00:00Z")
const after = (ms: number) => new Date(now + ms).toISOString()
const day = 86_400_000

describe("SessionRefetchDelay", () => {
    test("a 30 day token does not overflow the browser timer into a tight loop", () => {
        expect(SessionRefetchDelay.untilExpiry([after(30 * day)], now)).toBe(2_147_483_647)
    })

    test("a device clock ahead of the token does not read the session every second", () => {
        expect(SessionRefetchDelay.untilExpiry([after(-3_600_000)], now)).toBe(60_000)
    })

    test("a missing expiry does not produce a NaN delay that fires immediately", () => {
        expect(SessionRefetchDelay.untilExpiry([undefined], now)).toBe(60_000)
    })

    test("the earlier of two tokens is renewed before it lapses", () => {
        expect(SessionRefetchDelay.untilExpiry([after(3_600_000), after(30 * day)], now)).toBe(
            3_570_000
        )
    })
})
