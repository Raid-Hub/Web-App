import { describe, expect, test } from "bun:test"
import { Tag } from "~/models/tag"
import { formatActivityDisplayParts, getActivityDisplayParts } from "./display"

const context = {
    getActivityString: (activityId: number) => (activityId === 4 ? "Último deseo" : "Oryx"),
    getVersionString: (versionId: number) => (versionId === 1 ? "Estándar" : "Maestro"),
    hasVersion: (versionId: number) => [1, 3, 8].includes(versionId),
    getCheckpointName: () => null,
    pantheonVersions: [8]
}

describe("getActivityDisplayParts", () => {
    test("uses version ids for standard and master labels instead of translated names", () => {
        const standard = getActivityDisplayParts(
            {
                activityId: 10,
                playerCount: 6,
                fresh: true,
                flawless: false,
                versionId: 1,
                isContest: false,
                completed: true
            },
            context
        )
        const master = getActivityDisplayParts(
            {
                activityId: 10,
                playerCount: 6,
                fresh: true,
                flawless: false,
                versionId: 3,
                isContest: false,
                completed: true
            },
            context
        )

        expect(standard?.versionLabel).toBeNull()
        expect(master?.versionLabel).toBeNull()
        expect(master?.tags).toContain(Tag.MASTER)
    })

    test("uses the Last Wish activity id even when its displayed name is translated", () => {
        const parts = getActivityDisplayParts(
            {
                activityId: 4,
                playerCount: 2,
                fresh: true,
                flawless: false,
                versionId: 1,
                isContest: false,
                completed: true
            },
            context
        )

        expect(parts?.title).toBe("Último deseo")
        expect(parts?.tags).toContain(Tag.WISH_WALL)
    })
})

describe("formatActivityDisplayParts", () => {
    test("lets the locale format activity/version order and tag lists", () => {
        expect(
            formatActivityDisplayParts(
                { title: "Último deseo", versionLabel: "Desafío", tags: ["Solo", "Impecable"] },
                {
                    formatActivityVersion: (activity, version) => `${activity} (${version})`,
                    formatTags: tags =>
                        new Intl.ListFormat("es", {
                            type: "conjunction",
                            style: "short"
                        }).format(tags)
                }
            )
        ).toBe("Último deseo (Desafío) Solo e Impecable")
    })
})
