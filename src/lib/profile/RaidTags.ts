import { includedIn } from "~/lib/helpers"
import {
    PANTHEON_V1_NEZAREC_VERSION_ID,
    PANTHEON_V1_ORYX_VERSION_ID,
    PANTHEON_V1_RHULK_VERSION_ID,
    PANTHEON_V2_CALUS_VERSION_ID,
    PANTHEON_V2_INSURRECTION_VERSION_ID,
    PANTHEON_V2_MORGETH_VERSION_ID
} from "~/lib/manifest/pantheon"
import { type RaidHubInstance, type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

const opItemEvents: Record<
    string,
    {
        start: Date
        end: Date
        /** The raids the item made easier; every raid when omitted. */
        activityIds?: readonly number[]
    }
> = {
    horseman: { start: new Date("2023-04-26T17:00:00Z"), end: new Date("2023-04-28T17:00:00Z") },
    craftening: { start: new Date("2023-09-15T17:00:00Z"), end: new Date("2023-09-21T17:00:00Z") },
    quickfang: { start: new Date("2025-09-16T17:00:00Z"), end: new Date("2025-09-23T17:00:00Z") },
    shattershafts: {
        start: new Date("2026-01-27T17:00:00Z"),
        end: new Date("2026-02-03T17:00:00Z"),
        // Last Wish, Vow of the Disciple, Root of Nightmares, Crota's End and The Desert Perpetual
        activityIds: [4, 10, 12, 13, 15]
    }
}

const Solo = 0b101010 // includes trio and duo
const Flawless = 0b010100 // includes fresh
const Duo = 0b001010 // includes trio
const Fresh = 0b000100
const Trio = 0b00010
const Tier2Difficulty = 0b000001
const MasterFlawlessTrio = Trio | Flawless | Tier2Difficulty

const soloTaniksFirst = new Date("2024-09-12T17:00:00Z")
const trioFreshSalvationsEdgeAllowed = new Date("2025-01-01T00:00:00Z")
const patch970Reset = new Date("2026-06-09T17:00:00Z")
const duoGardenOfSalvationFirstEncounter = new Date("2026-09-21T09:35:00Z")
const soloVaultOfGlassFirst = new Date("2024-07-14T00:00:00Z")
const soloMasterVaultOfGlassFirst = new Date("2025-10-07T00:00:00Z")
const soloFreshVaultOfGlassReturned = new Date("2026-11-28T00:00:00Z")

export type RaidTag = {
    activity: RaidHubInstanceForPlayer
    bestPossible: boolean
    /** The tag's weight bitfield; every clear with this weight can stand in for the tag. */
    category: number
    isOverridden: boolean
}

/** Which clears carry a raid's tags and which clear each tag links to, shared by the profile card and the server that validates an owner's choice. */
export class RaidTags {
    static readonly MAX_TAGS = 3

    /** The weight bits a clear must carry for a given shape; solo includes duo and trio, and a trio clear stands for any clear of three or fewer. */
    static readonly SHAPES = {
        solo: Solo,
        lowman: Trio,
        flawless: Flawless
    } as const

    constructor(private readonly elevatedDifficulties: readonly number[]) {}

    static isEligible(activity: RaidHubInstanceForPlayer) {
        const date = new Date(activity.dateStarted)
        return (
            activity.player.completed &&
            !activity.isBlacklisted &&
            !Object.values(opItemEvents).some(
                ({ start, end, activityIds }) =>
                    date >= start &&
                    date <= end &&
                    (activityIds === undefined || activityIds.includes(activity.activityId))
            )
        )
    }

    /**
     * Picks up to three tags from one raid's clears. A choice (category to instance id) replaces
     * the automatic pick for its category only while that clear still qualifies for the category.
     */
    select(
        activities: readonly RaidHubInstanceForPlayer[],
        choices: Readonly<Record<string, string>> = {}
    ): RaidTag[] {
        const eligible = this.eligibleWithWeight(activities)

        let bitfield = 0
        let bitfieldForNormalDifficulty = 0
        let bitfieldForElevatedDifficulty = 0
        // A master trio flawless keeps a tag, and a slot, unless a solo one outranks it
        let owesMasterFlawlessTrio =
            eligible.some(c => c.weight === MasterFlawlessTrio) &&
            !eligible.some(c => RaidTags.matches(c.weight, Solo | MasterFlawlessTrio))
        const result = new Array<RaidTag>()
        for (const { activity, weight } of eligible) {
            const isElevatedDifficulty = !!(weight & Tier2Difficulty)
            // Master clears never cover a normal trio, so each difficulty keeps its own trio tag
            const covered = isElevatedDifficulty
                ? bitfieldForElevatedDifficulty
                : activity.playerCount === 3
                  ? bitfieldForNormalDifficulty
                  : bitfield
            const isOwed = owesMasterFlawlessTrio && weight === MasterFlawlessTrio
            const isSlotReserved =
                owesMasterFlawlessTrio && !isOwed && result.length === RaidTags.MAX_TAGS - 1

            if ((isOwed || weight & ~covered) && !isSlotReserved) {
                if (isOwed) owesMasterFlawlessTrio = false
                if (isElevatedDifficulty) {
                    bitfieldForElevatedDifficulty |= weight
                } else {
                    bitfieldForNormalDifficulty |= weight
                }
                bitfield |= weight

                const chosen = eligible.find(
                    c => c.weight === weight && c.activity.instanceId === choices[weight]
                )?.activity
                const picked = chosen ?? activity
                result.push({
                    activity: picked,
                    bestPossible: RaidTags.isBest(picked, weight),
                    category: weight,
                    isOverridden: chosen !== undefined
                })
                if (result.length >= RaidTags.MAX_TAGS) break
            }
        }

        return result
    }

    /** Every clear that can stand in for a tag of this category, in the order the automatic pick prefers them. */
    candidates(activities: readonly RaidHubInstanceForPlayer[], category: number) {
        return this.eligibleWithWeight(activities)
            .filter(c => c.weight === category)
            .map(c => c.activity)
    }

    /** Whether one clear is a legal pick for a tag of this category. */
    qualifies(activity: RaidHubInstanceForPlayer, category: number) {
        return (
            category > 0 &&
            RaidTags.isEligible(activity) &&
            this.weight(activity) === category &&
            !RaidTags.isIllegal(activity, category)
        )
    }

    /** The weight of a clear that may carry a tag, or 0 when the clear is not eligible, is not a completion or has a shape its raid does not allow. */
    legalWeight(activity: RaidHubInstanceForPlayer) {
        if (!RaidTags.isEligible(activity)) return 0
        const weight = this.weight(activity)
        return RaidTags.isIllegal(activity, weight) ? 0 : weight
    }

    /** Whether a clear was on one of the elevated difficulties, whatever the team size. */
    isElevatedDifficulty(activity: RaidHubInstance) {
        return includedIn(this.elevatedDifficulties, activity.versionId)
    }

    weight(activity: RaidHubInstance) {
        if (
            !activity.completed ||
            (activity.playerCount > 3 && !activity.flawless) ||
            activity.isBlacklisted
        )
            return 0

        let bitfield = 0
        switch (activity.playerCount) {
            case 1:
                bitfield |= Solo
                break
            case 2:
                bitfield |= Duo
                break
            case 3:
                bitfield |= Trio
                break
        }

        if (activity.flawless) {
            bitfield |= Flawless
        }

        if (activity.fresh) {
            bitfield |= Fresh
        }

        if (includedIn(this.elevatedDifficulties, activity.versionId)) {
            bitfield |= Tier2Difficulty
        }

        return bitfield
    }

    private eligibleWithWeight(activities: readonly RaidHubInstanceForPlayer[]) {
        return Array.from(activities)
            .filter(activity => RaidTags.isEligible(activity))
            .map(activity => ({ activity, weight: this.weight(activity) }))
            .filter(a => !RaidTags.isIllegal(a.activity, a.weight))
            .sort(
                (a, b) =>
                    a.activity.playerCount - b.activity.playerCount ||
                    b.weight - a.weight ||
                    (new Date(a.activity.dateCompleted) < new Date(b.activity.dateCompleted)
                        ? -1
                        : 1)
            )
    }

    static isIllegal(
        { activityId, versionId, dateCompleted }: RaidHubInstance,
        weight: number
    ): boolean {
        switch (activityId) {
            case 101:
                // Oryx Exalted — solo fresh needs a second player
                if (versionId === PANTHEON_V1_ORYX_VERSION_ID) {
                    return RaidTags.matches(weight, Solo | Fresh)
                }
                // Rhulk Indomitable — fresh lowman needs trio
                if (versionId === PANTHEON_V1_RHULK_VERSION_ID) {
                    return RaidTags.matches(weight, Duo | Fresh)
                }
                // Nezarec Sublime — fresh lowman needs trio
                if (versionId === PANTHEON_V1_NEZAREC_VERSION_ID) {
                    return RaidTags.matches(weight, Duo | Fresh)
                }
                return false
            case 102:
                // Morgeth Surpassing and Insurrection Prime Revolutionary — a full clear by two players is not possible
                if (
                    RaidTags.matches(weight, Duo | Fresh) &&
                    (versionId === PANTHEON_V2_MORGETH_VERSION_ID ||
                        versionId === PANTHEON_V2_INSURRECTION_VERSION_ID)
                ) {
                    return true
                }
                if (!RaidTags.matches(weight, Solo)) {
                    return false
                }
                // Calus Resplendent — shadow realm plates require multiple players
                if (versionId === PANTHEON_V2_CALUS_VERSION_ID) {
                    return true
                }
                // Morgeth Surpassing — ogre control and wipe recovery require multiple players
                if (versionId === PANTHEON_V2_MORGETH_VERSION_ID) {
                    return true
                }
                // Insurrection Prime Revolutionary — map routing and capacitor duties require multiple players
                if (versionId === PANTHEON_V2_INSURRECTION_VERSION_ID) {
                    return true
                }
                return false
            case 16:
                // epic desert perpetual - allow solo epic tags
                return false
            case 15:
                // fracturing encounter cannot be completed solo
                if (RaidTags.matches(weight, Solo)) {
                    return true
                }
                // worldline mechanics still need a third player
                if (RaidTags.matches(weight, Duo) && !RaidTags.matches(weight, Solo)) {
                    return true
                }
                return false
            case 14:
                // trio fresh - allow after 1/1/25
                return (
                    RaidTags.matches(weight, Trio | Fresh) &&
                    new Date(dateCompleted) < trioFreshSalvationsEdgeAllowed
                )
            case 13:
                // any crota lowman cp, or solo fresh
                return (
                    (RaidTags.matches(weight, Trio) && !RaidTags.matches(weight, Fresh)) ||
                    RaidTags.matches(weight, Solo | Fresh)
                )
            case 11:
                // duo fresh kf or solo oryx
                return RaidTags.matches(weight, Duo | Fresh) || RaidTags.matches(weight, Solo)
            case 10:
                // duo rhulk
                return RaidTags.matches(weight, Duo)
            case 8:
                // solo taniks before first clear
                return RaidTags.matches(weight, Solo) && new Date(dateCompleted) < soloTaniksFirst
            case 7:
                // duo fresh gos needs the 2026-09-21 first-encounter glitches, and flawless is not possible
                return (
                    RaidTags.matches(weight, Duo | Flawless) ||
                    (RaidTags.matches(weight, Duo | Fresh) &&
                        new Date(dateCompleted) < duoGardenOfSalvationFirstEncounter)
                )
            case 9:
                // solo fresh vog: from the first solo clear (master: napainter) until patch 9.7.0, and again from 2026-11-28
                if (!RaidTags.matches(weight, Solo | Fresh)) {
                    return false
                }
                {
                    const completed = new Date(dateCompleted)
                    const first = RaidTags.matches(weight, Tier2Difficulty)
                        ? soloMasterVaultOfGlassFirst
                        : soloVaultOfGlassFirst
                    return (
                        completed < first ||
                        (completed >= patch970Reset && completed < soloFreshVaultOfGlassReturned)
                    )
                }
            case 6:
                // solo crown
                return RaidTags.matches(weight, Solo)
            case 5:
                // duo flawless or solo scourge
                return RaidTags.matches(weight, Solo) || RaidTags.matches(weight, Duo | Flawless)
            case 4:
                // duo flawless wish
                return RaidTags.matches(weight, Duo | Flawless)
            case 3:
                // any spire lowman
                return RaidTags.matches(weight, Trio)
            case 2:
                // any fresh eater lowman
                return RaidTags.matches(weight, Trio | Fresh)
            case 1:
                // any fresh levi lowman
                return RaidTags.matches(weight, Trio | Fresh) || RaidTags.matches(weight, Solo)
            default:
                return false
        }
    }

    static isBest(
        { activityId }: { activityId: number; versionId: number },
        weight: number
    ): boolean {
        switch (activityId) {
            case 16:
                // epic desert perpetual - solo or trio flawless
                return RaidTags.matches(weight, Solo)

            case 15:
                // normal desert perpetual - trio flawless
                return RaidTags.matches(weight, Trio | Flawless)
            case 14:
                // trio flawless master or duo master witness or solo witness
                return (
                    RaidTags.matches(weight, Trio | Flawless | Tier2Difficulty) ||
                    RaidTags.matches(weight, Duo | Tier2Difficulty) ||
                    RaidTags.matches(weight, Solo)
                )
            case 13:
                // duo flawless master crota
                return RaidTags.matches(weight, Duo | Flawless | Tier2Difficulty)
            case 12:
                // solo flawless master ron
                return RaidTags.matches(weight, Solo | Flawless | Tier2Difficulty)
            case 11:
                // duo master oryx or trio flawless master
                return (
                    RaidTags.matches(weight, Duo | Tier2Difficulty) ||
                    RaidTags.matches(weight, Trio | Flawless | Tier2Difficulty)
                )
            case 10:
                // trio flawless master vow
                return RaidTags.matches(weight, Trio | Flawless | Tier2Difficulty)
            case 9:
                // solo atheon or duo flawless master vog
                return (
                    RaidTags.matches(weight, Solo) ||
                    RaidTags.matches(weight, Duo | Flawless | Tier2Difficulty)
                )
            case 8:
                // solo flawless dsc
                return RaidTags.matches(weight, Solo | Flawless)
            case 7:
                // solo sanc or trio flawless gos
                return RaidTags.matches(weight, Solo) || RaidTags.matches(weight, Trio | Flawless)
            case 6:
                // duo flawless crown
                return RaidTags.matches(weight, Duo | Flawless)
            case 5:
                // duo insurrection or trio flawless scourge
                return RaidTags.matches(weight, Duo) || RaidTags.matches(weight, Trio | Flawless)
            case 4:
                // solo queens or trio flawless wish
                return RaidTags.matches(weight, Solo) || RaidTags.matches(weight, Trio | Flawless)
            case 3:
                // flawless prestige :(
                return RaidTags.matches(weight, Flawless | Tier2Difficulty)
            case 2:
                // solo argos
                return RaidTags.matches(weight, Solo)
            case 1:
                // duo calus
                return RaidTags.matches(weight, Duo)
            default:
                return false
        }
    }

    static matches(a: number, compareTo: number) {
        return (a & compareTo) === compareTo
    }
}
