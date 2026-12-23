import { expect, test } from "bun:test"
import { PgcrReportSchema, zPgcrReport } from "./reporting"

const INVALID_REPORT = {
    categories: [],
    heuristics: [],
    explanation: "x".repeat(501),
    suspectedPlayers: []
}

const messagesOf = (schema: ReturnType<typeof PgcrReportSchema.create>) => {
    const result = schema.safeParse(INVALID_REPORT)
    return result.success ? [] : result.error.issues.map(issue => issue.message).sort()
}

test("a schema built from translated messages reports those messages, so a Spanish reporter never sees English validation text", () => {
    const translated = {
        categories: "motivo",
        explanationRequired: "explicación",
        explanationMax: "demasiado larga",
        suspectedMin: "al menos uno",
        suspectedMax: "máximo siete"
    }
    expect(messagesOf(PgcrReportSchema.create(translated))).toEqual([
        "al menos uno",
        "demasiado larga",
        "motivo"
    ])
})

test("the server schema keeps the English messages the API has always returned", () => {
    expect(messagesOf(zPgcrReport)).toEqual([
        "Explanation must be 500 characters or less",
        "Please select at least one player",
        "Please select at least one reason"
    ])
})

test("an explanation of 500 characters and one suspect still pass, so translation did not move the limits", () => {
    const schema = PgcrReportSchema.create(PgcrReportSchema.ENGLISH_MESSAGES)
    expect(
        schema.safeParse({
            categories: ["cheating"],
            heuristics: [],
            explanation: "x".repeat(500),
            suspectedPlayers: ["1"]
        }).success
    ).toBe(true)
})
