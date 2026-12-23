import { describe, expect, test } from "bun:test"
import profileTagsEn from "~/messages/en/profile-tags.json"
import profileTagsEs from "~/messages/es/profile-tags.json"
import { Tag } from "~/models/tag"
import { ActivityTagLabels } from "./ActivityTagLabels"

const spanish = new ActivityTagLabels(key => profileTagsEs[key])
const english = new ActivityTagLabels(key => profileTagsEn[key])

describe("ActivityTagLabels", () => {
    test("English labels read exactly as the English tag names, so English viewers see no change", () => {
        for (const tag of Object.values(Tag)) {
            expect(english.label(tag)).toBe(tag)
        }
    })

    test("a manifest checkpoint name is shown as given, never replaced or dropped", () => {
        expect(spanish.label("Kalli, the Corrupted")).toBe("Kalli, the Corrupted")
    })

    test("a run's tags are joined in the order the run lists them, each in the viewer's language", () => {
        expect(spanish.labels([Tag.SOLO, Tag.FLAWLESS, Tag.MASTER])).toBe("Solo Impecable Maestro")
        expect(spanish.labels([Tag.TRIO, "Kalli, the Corrupted"])).toBe("Trío Kalli, the Corrupted")
    })
})
