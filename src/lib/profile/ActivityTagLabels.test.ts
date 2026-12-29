import { describe, expect, test } from "bun:test"
import profileTagsEn from "~/messages/en/profile-tags.json"
import profileTagsEs from "~/messages/es/profile-tags.json"
import { Tag } from "~/models/tag"
import { ActivityTagLabels } from "./ActivityTagLabels"

const spanish = new ActivityTagLabels(key => profileTagsEs[key], "es")
const english = new ActivityTagLabels(key => profileTagsEn[key], "en")

describe("ActivityTagLabels", () => {
    test("English labels read exactly as the English tag names, so English viewers see no change", () => {
        for (const tag of Object.values(Tag)) {
            expect(english.label(tag)).toBe(tag)
        }
    })

    test("a manifest checkpoint name is shown as given, never replaced or dropped", () => {
        expect(spanish.label("Kalli, the Corrupted")).toBe("Kalli, the Corrupted")
    })

    test("a run's tags use the viewer's list formatting and localized labels", () => {
        expect(spanish.labels([Tag.SOLO, Tag.FLAWLESS, Tag.MASTER])).toBe(
            new Intl.ListFormat("es", { type: "conjunction", style: "short" }).format([
                "Solo",
                "Impecable",
                "Maestro"
            ])
        )
        expect(spanish.labels([Tag.TRIO, "Kalli, the Corrupted"])).toBe(
            new Intl.ListFormat("es", { type: "conjunction", style: "short" }).format([
                "Trío",
                "Kalli, the Corrupted"
            ])
        )
    })
})
