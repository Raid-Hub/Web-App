import { describe, expect, test } from "bun:test"
import { formatKdRelativeToAveragePercentage } from "./formatting"

describe("formatKdRelativeToAveragePercentage", () => {
    test("flawless trio (390/0, 371/0, 431/0) shows no lift instead of -64%", () => {
        const team = [
            { kills: 390, deaths: 0 },
            { kills: 371, deaths: 0 },
            { kills: 431, deaths: 0 }
        ]
        expect(formatKdRelativeToAveragePercentage(431, team)).toBeNull()
    })

    test("a zero-death player beside a one-death player shows no lift instead of -50%", () => {
        const team = [
            { kills: 100, deaths: 0 },
            { kills: 100, deaths: 1 }
        ]
        expect(formatKdRelativeToAveragePercentage(100, team)).toBeNull()
    })

    test("one zero-death player hides the lift for the players who did die", () => {
        const team = [
            { kills: 300, deaths: 0 },
            { kills: 200, deaths: 4 },
            { kills: 100, deaths: 5 }
        ]
        expect(formatKdRelativeToAveragePercentage(50, team)).toBeNull()
    })

    test("every player has deaths: the best player's lift is the exact non-negative percentage", () => {
        const team = [
            { kills: 300, deaths: 3 },
            { kills: 200, deaths: 4 },
            { kills: 100, deaths: 5 }
        ]
        // team K/D = 600 / 12 = 50; best player K/D = 100; 100 / 50 - 1 = +100%
        expect(formatKdRelativeToAveragePercentage(100, team)).toBe("+100%")
    })

    test("a below-average player shows a signed negative rounded percentage", () => {
        const team = [
            { kills: 300, deaths: 3 },
            { kills: 200, deaths: 4 },
            { kills: 100, deaths: 5 }
        ]
        // 20 / 50 - 1 = -60%
        expect(formatKdRelativeToAveragePercentage(20, team)).toBe("-60%")
    })

    test("rounds to whole percent", () => {
        const team = [
            { kills: 10, deaths: 3 },
            { kills: 10, deaths: 4 }
        ]
        // team K/D = 20 / 7 = 2.857; 10 / 3 = 3.333; lift = +16.67% -> +17%
        expect(formatKdRelativeToAveragePercentage(10 / 3, team)).toBe("+17%")
    })

    test("team with zero deaths shows no lift instead of dividing by zero", () => {
        expect(
            formatKdRelativeToAveragePercentage(5, [
                { kills: 5, deaths: 0 },
                { kills: 0, deaths: 0 }
            ])
        ).toBeNull()
    })

    test("team with no kills shows no lift instead of a -100% average of zero", () => {
        expect(formatKdRelativeToAveragePercentage(0, [{ kills: 0, deaths: 2 }])).toBeNull()
    })
})
