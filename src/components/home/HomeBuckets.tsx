"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { PANTHEON_COMMUNITY_RACE_VERSION_ID } from "~/lib/manifest/pantheon"
import { SpeedrunVariables } from "~/lib/speedrun/speedrun-com-mappings"
import { cn } from "~/lib/tw"
import type { RaidHubActivityDefinition } from "~/services/raidhub/types"
import { CloudflareActivitySplash } from "../CloudflareImage"

type LinkItem = { href: string; label: string; accent?: "gold" }
type LinkSection = { title: string; links: LinkItem[] }

export const Buckets = () => {
    const {
        listedRaidIds,
        pantheonIds,
        activePantheonIds,
        activePantheonVersions,
        pantheonSunsetVersions,
        getActivityDefinition,
        getVersionString,
        getUrlPathForVersion,
        resprisedRaidIds,
        getVersionsForActivity
    } = useRaidHubManifest()

    const raids = useMemo(
        () =>
            listedRaidIds
                .filter(id => !pantheonIds.includes(id))
                .toSorted((a, b) => b - a)
                .map(id => getActivityDefinition(id))
                .filter((raid): raid is RaidHubActivityDefinition => raid != null),
        [listedRaidIds, pantheonIds, getActivityDefinition]
    )

    const epicDpIndex = raids.findIndex(raid => raid.path === "desertperpetualepic")
    const raidsBeforeEpic = epicDpIndex === -1 ? raids : raids.slice(0, epicDpIndex)
    const raidsFromEpic = epicDpIndex === -1 ? [] : raids.slice(epicDpIndex)

    const sunsetPantheonId = useMemo(
        () => pantheonIds.find(id => getActivityDefinition(id)?.isSunset) ?? null,
        [pantheonIds, getActivityDefinition]
    )

    const pantheonRows = (
        versions: readonly number[],
        activityId: number | null,
        includeCommunityRace: boolean
    ): BoardRow[] =>
        versions
            .toSorted((a, b) => b - a)
            .flatMap(version => {
                const path = getUrlPathForVersion(version)
                if (!path) return []

                return [
                    {
                        key: `pantheon-${version}`,
                        title: getVersionString(version),
                        subtitle:
                            (activityId != null ? getActivityDefinition(activityId)?.name : null) ??
                            "The Pantheon",
                        activityId,
                        versionId: version,
                        team: [
                            ...(includeCommunityRace &&
                            version === PANTHEON_COMMUNITY_RACE_VERSION_ID
                                ? [PANTHEON_COMMUNITY_RACE_LINK]
                                : []),
                            {
                                href: `/leaderboards/team/pantheon/first/${path}`,
                                label: "First Completions"
                            }
                        ],
                        speedrun: [],
                        fullClears: {
                            href: `/leaderboards/individual/pantheon/${path}/freshClears`,
                            label: "Full Clears"
                        },
                        clears: null,
                        sherpas: null
                    }
                ]
            })

    const raidRow = (raid: RaidHubActivityDefinition): BoardRow => {
        const sections = buildRaidSections(raid, resprisedRaidIds, getVersionsForActivity)
        const [team, speedrun, individual] = sections.map(section => section.links)

        return {
            key: `raid-${raid.id}`,
            title: raid.name,
            subtitle: formatReleaseDate(raid.releaseDate),
            activityId: raid.id,
            versionId: null,
            team,
            speedrun,
            fullClears: individual[0],
            clears: individual[1],
            sherpas: individual[2]
        }
    }

    const rows: BoardRow[] = [
        ...raidsBeforeEpic.map(raidRow),
        ...(activePantheonVersions.length > 0
            ? pantheonRows(activePantheonVersions, activePantheonIds[0] ?? null, true)
            : []),
        ...raidsFromEpic.map(raidRow),
        ...(pantheonSunsetVersions.length > 0
            ? pantheonRows(pantheonSunsetVersions, sunsetPantheonId, false)
            : [])
    ]

    return (
        <section className="border-line bg-card border" aria-label="Leaderboards">
            <div
                className={cn(
                    rowGrid,
                    "border-line text-subtle border-b py-2 text-xs font-semibold tracking-wider uppercase max-md:hidden"
                )}>
                <span>Raid</span>
                <span>Team</span>
                <span>Speedrun</span>
                <span>Full Clears</span>
                <span>Clears</span>
                <span>Sherpas</span>
            </div>
            <ul className="divide-line divide-y">
                {rows.map(row => (
                    <BoardRowItem key={row.key} row={row} />
                ))}
            </ul>
        </section>
    )
}

type BoardRow = {
    key: string
    title: string
    subtitle: string | null
    activityId: number | null
    versionId: number | null
    team: LinkItem[]
    speedrun: LinkItem[]
    fullClears: LinkItem | null
    clears: LinkItem | null
    sherpas: LinkItem | null
}

const rowGrid =
    "md:grid md:grid-cols-[minmax(13rem,1.2fr)_minmax(0,1.6fr)_minmax(0,1.2fr)_repeat(3,minmax(5.5rem,0.5fr))] md:items-center md:gap-x-4 px-4"

function formatReleaseDate(iso: string | null | undefined): string | null {
    if (!iso) return null

    return new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    })
}

function BoardLink({ href, label, accent }: LinkItem) {
    return (
        <Link
            href={href}
            className={cn(
                "hover:text-foreground text-hyperlink whitespace-nowrap hover:underline",
                accent === "gold" && "font-semibold"
            )}>
            {label}
        </Link>
    )
}

function LinkCell({ label, links }: { label: string; links: (LinkItem | null)[] }) {
    const present = links.filter((link): link is LinkItem => link != null)

    return (
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-sm max-md:py-0.5">
            <span className="text-subtle w-20 shrink-0 text-xs font-semibold tracking-wider uppercase md:hidden">
                {label}
            </span>
            {present.length > 0 ? (
                present.map(link => <BoardLink key={link.href} {...link} />)
            ) : (
                <span className="text-subtle max-md:hidden">–</span>
            )}
        </div>
    )
}

function BoardRowItem({ row }: { row: BoardRow }) {
    return (
        <li className={cn(rowGrid, "hover:bg-raise py-2.5 max-md:space-y-1")}>
            <div className="flex min-w-0 items-center gap-3 max-md:mb-1">
                <div className="bg-muted relative h-10 w-16 shrink-0 overflow-hidden">
                    {row.activityId != null && (
                        <CloudflareActivitySplash
                            activityId={row.activityId}
                            versionId={row.versionId ?? undefined}
                            alt=""
                            fill
                            className="object-cover"
                        />
                    )}
                </div>
                <div className="min-w-0">
                    <div className="truncate text-sm leading-5 font-semibold">{row.title}</div>
                    {row.subtitle && (
                        <div className="text-subtle truncate text-xs leading-4">{row.subtitle}</div>
                    )}
                </div>
            </div>
            <LinkCell label="Team" links={row.team} />
            <LinkCell label="Speedrun" links={row.speedrun} />
            <LinkCell label="Full Clears" links={[row.fullClears]} />
            <LinkCell label="Clears" links={[row.clears]} />
            <LinkCell label="Sherpas" links={[row.sherpas]} />
        </li>
    )
}

const PANTHEON_COMMUNITY_RACE_LINK: LinkItem = {
    href: "/leaderboards/team/custom/pantheon-community-race",
    label: "Community Race",
    accent: "gold"
}

function buildRaidSections(
    raid: RaidHubActivityDefinition,
    resprisedRaidIds: readonly number[],
    getVersionsForActivity: (
        activityId: number
    ) => readonly { id: number; path: string; name: string; isChallengeMode: boolean }[]
): LinkSection[] {
    const path = raid.path
    const team: LinkItem[] = [
        { href: `/leaderboards/team/${path}/worldfirst`, label: "World First", accent: "gold" }
    ]

    const speedrun: LinkItem[] = []
    const srcVar = SpeedrunVariables[path]?.variable
    if (srcVar) {
        for (const [type, data] of Object.entries(srcVar.values)) {
            speedrun.push({
                href: `/leaderboards/team/${path}/speedrun/${type}`,
                label: data.displayName
            })
        }
    } else {
        speedrun.push({
            href: `/leaderboards/team/${path}/speedrun/any`,
            label: "Any %"
        })
    }

    const isReprised = resprisedRaidIds.includes(raid.id)
    const miscBoards = getVersionsForActivity(raid.id).filter(
        v =>
            v.id !== 32 &&
            v.id !== 2 &&
            ((v.id == 1 ? raid.id >= 15 : !isReprised) || (isReprised && !v.isChallengeMode))
    )

    for (const version of miscBoards) {
        team.push({
            href: `/leaderboards/team/${path}/first/${version.path}`,
            label: `First ${version.name.replace("Standard", "Normal Contest")}`
        })
    }

    const individual: LinkItem[] = [
        { href: `/leaderboards/individual/${path}/freshClears`, label: "Full Clears" },
        { href: `/leaderboards/individual/${path}/clears`, label: "Any Clears" },
        { href: `/leaderboards/individual/${path}/sherpas`, label: "Sherpas" }
    ]

    return [
        { title: "Team", links: team },
        { title: "Speedrun", links: speedrun },
        { title: "Individual", links: individual }
    ]
}
