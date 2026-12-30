import { describe, expect, test } from "bun:test"
import { CUTTHROAT_SKULL_HASH } from "~/lib/manifest/elevatedDifficulties"
import { InstanceFactory } from "~/test/factories"
import { PROFILE_BORDER_IDS, ProfileBorders, type ProfileBorderId } from "./ProfileBorders"
import { RaidTags } from "./RaidTags"

const borders = new ProfileBorders(new RaidTags([3, 4]))

const ROOT_OF_NIGHTMARES = 12
const MASTER = 4

const clear = (overrides: Parameters<typeof InstanceFactory.forPlayer>[0]) =>
    InstanceFactory.forPlayer({
        activityId: ROOT_OF_NIGHTMARES,
        playerCount: 6,
        flawless: false,
        fresh: false,
        isDayOne: false,
        isContest: false,
        isPantheon: false,
        isBlacklisted: false,
        ...overrides
    })

const earnedBy = (...clears: ReturnType<typeof clear>[]) => borders.unlocked(clears)

describe("ProfileBorders.unlocked", () => {
    test("a player with only full-team normal clears has earned no border", () => {
        expect(earnedBy(clear({}))).toEqual([])
    })

    test("a Cutthroat flawless does not count as Master", () => {
        expect(earnedBy(clear({ flawless: true, skullHashes: [CUTTHROAT_SKULL_HASH] }))).toEqual([
            "flawless"
        ])
    })

    test("a trio clear earns Lowman but not Solo or Lowman Flawless", () => {
        expect(earnedBy(clear({ playerCount: 3 }))).toEqual(["lowman"])
    })

    test("a solo clear earns Solo and Lowman but not Solo Flawless", () => {
        expect(earnedBy(clear({ playerCount: 1 }))).toEqual(["lowman", "solo"])
    })

    test("a flawless full-team clear earns Flawless but not Lowman Flawless", () => {
        expect(earnedBy(clear({ flawless: true }))).toEqual(["flawless"])
    })

    test("a flawless trio earns Lowman Flawless but not Solo Flawless", () => {
        expect(earnedBy(clear({ playerCount: 3, flawless: true }))).toEqual([
            "lowman",
            "flawless",
            "lowman-flawless"
        ])
    })

    test("a flawless solo earns Solo Flawless", () => {
        expect(earnedBy(clear({ playerCount: 1, flawless: true }))).toContain("solo-flawless")
    })

    test("a solo and a separate flawless full team do not add up to Solo Flawless or Lowman Flawless", () => {
        const earned = earnedBy(clear({ playerCount: 1 }), clear({ flawless: true }))

        expect(earned).not.toContain("solo-flawless")
        expect(earned).not.toContain("lowman-flawless")
    })

    test("Day One and Contest are separate, so a day one clear is not a contest clear", () => {
        expect(earnedBy(clear({ isDayOne: true }))).toEqual(["day-one"])
        expect(earnedBy(clear({ isContest: true }))).toEqual(["contest"])
    })

    test("a master clear earns Master but not Master Flawless", () => {
        expect(earnedBy(clear({ versionId: MASTER }))).toEqual(["master"])
    })

    test("a flawless master clear earns Master Flawless but not Master Flawless Trio", () => {
        const earned = earnedBy(clear({ versionId: MASTER, flawless: true }))

        expect(earned).toContain("master-flawless")
        expect(earned).not.toContain("master-flawless-trio")
    })

    test("a flawless master trio earns Master Flawless Trio, and a flawless trio on normal does not", () => {
        expect(earnedBy(clear({ versionId: MASTER, flawless: true, playerCount: 3 }))).toContain(
            "master-flawless-trio"
        )
        expect(earnedBy(clear({ versionId: 1, flawless: true, playerCount: 3 }))).not.toContain(
            "master-flawless-trio"
        )
    })

    test("a master clear and a separate flawless clear do not add up to Master Flawless", () => {
        expect(earnedBy(clear({ versionId: MASTER }), clear({ flawless: true }))).not.toContain(
            "master-flawless"
        )
    })

    test("Master on 5 Raids needs five different raids, not five clears of one", () => {
        const sameRaid = Array.from({ length: 5 }, () => clear({ versionId: MASTER }))
        const fourRaids = [9, 10, 11, 12].map(activityId =>
            clear({ activityId, versionId: MASTER })
        )
        const fiveRaids = [...fourRaids, clear({ activityId: 13, versionId: MASTER })]

        expect(borders.unlocked(sameRaid)).not.toContain("master-5-raids")
        expect(borders.unlocked(fourRaids)).not.toContain("master-5-raids")
        expect(borders.unlocked(fiveRaids)).toContain("master-5-raids")
    })

    test("a pantheon master clear does not count as a raid for Master on 5 Raids", () => {
        const pantheon = clear({ activityId: 101, versionId: MASTER, isPantheon: true })
        const four = [9, 10, 11, 12].map(activityId => clear({ activityId, versionId: MASTER }))

        expect(borders.unlocked([...four, pantheon])).not.toContain("master-5-raids")
    })

    test("clear milestones unlock at exactly their count", () => {
        const clears = (n: number) => Array.from({ length: n }, () => clear({}))

        expect(borders.unlocked(clears(99))).toEqual([])
        expect(borders.unlocked(clears(100))).toEqual(["clears-100"])
        expect(borders.unlocked(clears(1000))).toEqual(["clears-100", "clears-1000"])
    })

    test("a clear the player did not finish earns nothing even if the team did", () => {
        expect(
            earnedBy(clear({ playerCount: 3, isDayOne: true, player: { completed: false } }))
        ).toEqual([])
    })

    test("an unfinished instance earns nothing", () => {
        expect(earnedBy(clear({ playerCount: 1, completed: false }))).toEqual([])
    })

    test("a blacklisted clear earns nothing, so a cheated solo cannot unlock a border", () => {
        expect(earnedBy(clear({ playerCount: 1, isBlacklisted: true }))).toEqual([])
    })

    test("a solo of a raid that cannot be done alone earns no solo border", () => {
        const fracturingEncounterSolo = clear({ activityId: 15, playerCount: 1 })

        expect(earnedBy(fracturingEncounterSolo)).toEqual([])
    })

    test("earned borders come back in catalog order", () => {
        const earned: ProfileBorderId[] = earnedBy(
            clear({ isDayOne: true }),
            clear({ flawless: true }),
            clear({ playerCount: 3 })
        )

        expect(earned).toEqual(["lowman", "flawless", "day-one"])
    })
})

describe("ProfileBorders catalog", () => {
    test("every id has exactly one entry with a name, a rule and a distinct ring", () => {
        const entries = PROFILE_BORDER_IDS.map(id => ProfileBorders.find(id))

        expect(entries.map(e => e.id)).toEqual([...PROFILE_BORDER_IDS])
        expect(new Set(entries.map(e => e.ring)).size).toBe(entries.length)
        expect(new Set(entries.map(e => e.name)).size).toBe(entries.length)
        for (const entry of entries) {
            expect(entry.name.length).toBeGreaterThan(0)
            expect(entry.rule.length).toBeGreaterThan(0)
        }
    })

    test("100 Clears is a plain tier border: it neither turns nor glows", () => {
        const { animated, ring } = ProfileBorders.find("clears-100")

        expect(animated).toBe(false)
        expect(ring).not.toContain("shadow-")
    })

    test("the default draws no ring, so a profile without a border looks as it did before", () => {
        expect(ProfileBorders.find(null).ring).toBe("")
        expect(ProfileBorders.find(null).animated).toBe(false)
    })

    test("a stored id outside the catalog reads as no border", () => {
        expect(ProfileBorders.parse("gold")).toBeNull()
        expect(ProfileBorders.parse("")).toBeNull()
        expect(ProfileBorders.parse(null)).toBeNull()
    })

    test("a stored id in the catalog reads back as itself", () => {
        expect(ProfileBorders.parse("master")).toBe("master")
    })
})
