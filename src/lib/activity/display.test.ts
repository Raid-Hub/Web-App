import { describe, expect, test } from "bun:test"
import { CUTTHROAT_SKULL_HASH } from "~/lib/manifest/elevatedDifficulties"
import { Tag } from "~/models/tag"
import { formatActivityDisplayParts, getActivityDisplayParts } from "./display"

const context = {
    getActivityString: (activityId: number) => (activityId === 4 ? "Último deseo" : "Oryx"),
    getVersionString: (versionId: number) => (versionId === 1 ? "Estándar" : "Maestro"),
    hasVersion: (versionId: number) => [1, 3, 4, 8].includes(versionId),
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
                completed: true,
                skullHashes: []
            },
            context
        )
        const master = getActivityDisplayParts(
            {
                activityId: 10,
                playerCount: 6,
                fresh: true,
                flawless: false,
                versionId: 4,
                isContest: false,
                completed: true,
                skullHashes: []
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
                completed: true,
                skullHashes: []
            },
            context
        )

        expect(parts?.title).toBe("Último deseo")
        expect(parts?.tags).toContain(Tag.WISH_WALL)
    })
})

describe("Prestige", () => {
    test("is not tagged as Master", () => {
        const prestige = getActivityDisplayParts(
            {
                activityId: 10,
                playerCount: 6,
                fresh: true,
                flawless: false,
                versionId: 3,
                isContest: false,
                completed: true,
                skullHashes: []
            },
            context
        )

        expect(prestige?.tags).not.toContain(Tag.MASTER)
    })

    const soloArgos = {
        activityId: 2,
        playerCount: 1,
        fresh: false,
        flawless: false,
        versionId: 3,
        isContest: false,
        completed: true,
        skullHashes: []
    }
    const eater = {
        ...context,
        getActivityString: () => "Eater of Worlds",
        getVersionString: () => "Prestige",
        getCheckpointName: () => "Argos"
    }

    test("a label without the raid title still says Prestige", () => {
        const parts = getActivityDisplayParts(soloArgos, eater, { excludeTitle: true })

        expect(parts?.tags).toEqual([Tag.SOLO, Tag.PRESTIGE, "Argos"])
    })

    test("a label with the raid title does not say Prestige twice", () => {
        const parts = getActivityDisplayParts(soloArgos, eater)

        expect(formatActivityDisplayParts(parts!)).toBe("Eater of Worlds Prestige Solo Argos")
    })
})

describe("formatActivityDisplayParts", () => {
    test("the catalog decides activity/version order and each tag is translated", () => {
        expect(
            formatActivityDisplayParts(
                { title: "Último deseo", versionLabel: "Desafío", tags: ["Solo", "Impecable"] },
                {
                    formatActivityVersion: (activity, version) => `${activity} (${version})`,
                    formatTags: tags => tags.join(" ")
                }
            )
        ).toBe("Último deseo (Desafío) Solo Impecable")
    })
})

describe("Cutthroat label", () => {
    test("a Cutthroat clear is named after its shape", () => {
        const parts = getActivityDisplayParts(
            {
                activityId: 15,
                playerCount: 1,
                fresh: true,
                flawless: true,
                versionId: 1,
                isContest: false,
                completed: true,
                skullHashes: [CUTTHROAT_SKULL_HASH]
            },
            context
        )

        expect(parts?.tags).toEqual([Tag.SOLO, Tag.FLAWLESS, Tag.CUTTHROAT])
    })
})
