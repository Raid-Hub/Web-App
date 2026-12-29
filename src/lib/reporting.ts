import { z } from "zod"
import report from "~/messages/en/pgcr-report.json"

export const pgcrReportReasons = [
    { id: "cheating", label: "General Cheating" },
    { id: "networkmanipulation", label: "Network Manipulation" },
    { id: "offensive", label: "Offensive Player Names" },
    { id: "cheatercarry", label: "Cheater Carrying Others" },
    { id: "falseblacklist", label: "Incorrectly Blacklisted" }
] as const

export const pgcrReportHeuristics = [
    { id: "playercount", label: "Player Count" },
    { id: "speed", label: "Completion Time" },
    { id: "kills", label: "Total Kill Count" },
    { id: "heavykills", label: "Heavy Weapon Kills" },
    { id: "grenadekills", label: "Grenade Kills" },
    { id: "superkills", label: "Super Kills" }
] as const

export type PgcrReportMessages = {
    categories: string
    explanationRequired: string
    explanationMax: string
    suspectedMin: string
    suspectedMax: string
}

export class PgcrReportSchema {
    static readonly ENGLISH_MESSAGES: PgcrReportMessages = {
        categories: report["validation.categories"],
        explanationRequired: report["validation.explanationRequired"],
        explanationMax: report["validation.explanationMax"],
        suspectedMin: report["validation.suspectedMin"],
        suspectedMax: report["validation.suspectedMax"]
    }

    static create(messages: PgcrReportMessages) {
        return z.object({
            categories: z.array(z.string()).min(1, messages.categories),
            heuristics: z.array(z.string()),
            explanation: z
                .string()
                .min(1, messages.explanationRequired)
                .max(500, messages.explanationMax),
            suspectedPlayers: z
                .array(z.string())
                .min(1, messages.suspectedMin)
                .max(7, messages.suspectedMax)
        })
    }
}

export const zPgcrReport = PgcrReportSchema.create(PgcrReportSchema.ENGLISH_MESSAGES)
