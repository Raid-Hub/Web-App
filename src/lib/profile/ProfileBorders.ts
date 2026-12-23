import { RaidTags } from "~/lib/profile/RaidTags"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

export const PROFILE_BORDER_IDS = [
    "lowman",
    "solo",
    "flawless",
    "lowman-flawless",
    "solo-flawless",
    "day-one",
    "contest",
    "master",
    "clears-100",
    "master-flawless",
    "master-flawless-trio",
    "master-5-raids",
    "clears-1000"
] as const

export type ProfileBorderId = (typeof PROFILE_BORDER_IDS)[number]

export type ProfileBorder = {
    /** null is the default: the profile picture keeps the plain border. */
    id: ProfileBorderId | null
    name: string
    /** The unlock rule in the words the editor shows. */
    rule: string
    /** Tailwind classes for the ring layer drawn behind the profile picture. */
    ring: string
    /** Whether the ring slowly turns; the frame turns this off for visitors who prefer reduced motion. */
    animated: boolean
}

const MASTER_RAIDS_REQUIRED = 5

/** The fixed set of profile borders, the rule that unlocks each from a player's clears, and how each one looks, so the server that checks a choice and the editor that offers it cannot disagree. */
export class ProfileBorders {
    static readonly DEFAULT: ProfileBorder = {
        id: null,
        name: "None",
        rule: "The plain border.",
        ring: "",
        animated: false
    }

    static readonly CATALOG: readonly ProfileBorder[] = [
        ProfileBorders.DEFAULT,
        {
            id: "lowman",
            name: "Lowman",
            rule: "Clear a raid with three players or fewer.",
            ring: "bg-[conic-gradient(var(--color-sky-300),var(--color-sky-600),var(--color-sky-300))]",
            animated: false
        },
        {
            id: "solo",
            name: "Solo",
            rule: "Clear a raid alone.",
            ring: "bg-[conic-gradient(var(--color-amber-200),var(--color-amber-500),var(--color-amber-200))]",
            animated: false
        },
        {
            id: "flawless",
            name: "Flawless",
            rule: "Clear a raid without dying.",
            ring: "bg-[conic-gradient(var(--color-emerald-300),var(--color-emerald-600),var(--color-emerald-300))]",
            animated: false
        },
        {
            id: "day-one",
            name: "Day One",
            rule: "Clear a raid on its release day.",
            ring: "bg-[conic-gradient(var(--color-fuchsia-300),var(--color-violet-500),var(--color-fuchsia-300))]",
            animated: false
        },
        {
            id: "master",
            name: "Master",
            rule: "Clear a raid on master or another elevated difficulty.",
            ring: "bg-[conic-gradient(var(--color-red-300),var(--color-red-700),var(--color-red-300))]",
            animated: false
        },
        {
            id: "clears-100",
            name: "100 Clears",
            rule: "Clear raids 100 times.",
            ring: "bg-[conic-gradient(var(--color-slate-200),var(--color-slate-500),var(--color-slate-200))]",
            animated: false
        },
        {
            id: "lowman-flawless",
            name: "Lowman Flawless",
            rule: "Clear a raid with three players or fewer without dying.",
            ring: "bg-[conic-gradient(var(--color-sky-200),var(--color-emerald-400),var(--color-sky-500),var(--color-emerald-400),var(--color-sky-200))] shadow-[0_0_10px_1px] shadow-emerald-400/50",
            animated: true
        },
        {
            id: "solo-flawless",
            name: "Solo Flawless",
            rule: "Clear a raid alone without dying.",
            ring: "bg-[conic-gradient(var(--color-amber-100),var(--color-amber-400),var(--color-emerald-300),var(--color-amber-400),var(--color-amber-100))] shadow-[0_0_14px_2px] shadow-amber-300/60",
            animated: true
        },
        {
            id: "contest",
            name: "Contest",
            rule: "Clear a raid in contest mode.",
            ring: "bg-[conic-gradient(var(--color-fuchsia-200),var(--color-violet-400),var(--color-fuchsia-500),var(--color-violet-400),var(--color-fuchsia-200))] shadow-[0_0_14px_2px] shadow-fuchsia-400/60",
            animated: true
        },
        {
            id: "master-flawless",
            name: "Master Flawless",
            rule: "Clear a raid on master or another elevated difficulty without dying.",
            ring: "bg-[conic-gradient(var(--color-red-200),var(--color-red-600),var(--color-orange-400),var(--color-red-600),var(--color-red-200))] shadow-[0_0_12px_2px] shadow-red-500/50",
            animated: true
        },
        {
            id: "master-flawless-trio",
            name: "Master Flawless Trio",
            rule: "Clear a raid on master or another elevated difficulty with three players or fewer without dying.",
            ring: "bg-[conic-gradient(var(--color-yellow-100),var(--color-red-500),var(--color-fuchsia-500),var(--color-sky-400),var(--color-yellow-100))] shadow-[0_0_16px_3px] shadow-red-400/60",
            animated: true
        },
        {
            id: "master-5-raids",
            name: "Master on 5 Raids",
            rule: `Clear ${MASTER_RAIDS_REQUIRED} different raids on master or another elevated difficulty.`,
            ring: "bg-[conic-gradient(var(--color-red-400),var(--color-orange-300),var(--color-red-400),var(--color-orange-300),var(--color-red-400))] shadow-[0_0_12px_2px] shadow-orange-400/50",
            animated: true
        },
        {
            id: "clears-1000",
            name: "1000 Clears",
            rule: "Clear raids 1000 times.",
            ring: "bg-[conic-gradient(var(--color-yellow-100),var(--color-yellow-500),var(--color-yellow-100),var(--color-yellow-600),var(--color-yellow-100))] shadow-[0_0_14px_2px] shadow-yellow-300/60",
            animated: true
        }
    ]

    private static readonly CLEAR_MILESTONES = [
        ["clears-100", 100],
        ["clears-1000", 1000]
    ] as const

    constructor(private readonly tags: RaidTags) {}

    /** A stored value that is not a border in the catalog reads as no border, so a public page never errors on it. */
    static parse(stored: string | null): ProfileBorderId | null {
        return PROFILE_BORDER_IDS.find(id => id === stored) ?? null
    }

    static find(id: ProfileBorderId | null) {
        return ProfileBorders.CATALOG.find(border => border.id === id) ?? ProfileBorders.DEFAULT
    }

    /** The borders a player's clears earn; the default is always available and is not listed. */
    unlocked(history: readonly RaidHubInstanceForPlayer[]): ProfileBorderId[] {
        const earned = new Set<ProfileBorderId>()
        const { solo, lowman, flawless } = RaidTags.SHAPES
        const masterRaids = new Set<number>()
        let raidClears = 0

        for (const clear of history) {
            if (!RaidTags.isEligible(clear)) continue

            const weight = this.tags.legalWeight(clear)
            const isFlawless = RaidTags.matches(weight, flawless)
            const isLowman = RaidTags.matches(weight, lowman)
            const isMaster = this.tags.isElevatedDifficulty(clear)

            if (isLowman) earned.add("lowman")
            if (RaidTags.matches(weight, solo)) earned.add("solo")
            if (isFlawless) earned.add("flawless")
            if (isLowman && isFlawless) earned.add("lowman-flawless")
            if (RaidTags.matches(weight, solo | flawless)) earned.add("solo-flawless")
            if (clear.isDayOne) earned.add("day-one")
            if (clear.isContest) earned.add("contest")
            if (isMaster) earned.add("master")
            if (isMaster && isFlawless) earned.add("master-flawless")
            if (isMaster && isFlawless && isLowman) earned.add("master-flawless-trio")

            if (!clear.isPantheon) {
                raidClears++
                if (isMaster) masterRaids.add(clear.activityId)
            }
        }

        if (masterRaids.size >= MASTER_RAIDS_REQUIRED) earned.add("master-5-raids")
        for (const [id, required] of ProfileBorders.CLEAR_MILESTONES) {
            if (raidClears >= required) earned.add(id)
        }

        return PROFILE_BORDER_IDS.filter(id => earned.has(id))
    }
}
