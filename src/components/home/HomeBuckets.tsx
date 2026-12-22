import { ChevronRight } from "lucide-react"
import Link from "next/link"
import { getActivePantheonIds, PANTHEON_COMMUNITY_RACE_VERSION_ID } from "~/lib/manifest/pantheon"
import { toCustomDateString } from "~/lib/presentation/dates"
import { getSpeedrunBoardPath } from "~/lib/speedrun/speedrun-com-board"
import { SpeedrunRaidAliases, SpeedrunVariables } from "~/lib/speedrun/speedrun-com-mappings"
import { cn } from "~/lib/tw"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"
import type { RaidHubActivityDefinition, RaidHubManifestResponse } from "~/services/raidhub/types"
import { CardTitle } from "~/shad/card"
import { CloudflareActivitySplash } from "../CloudflareImage"
import { HomeCard } from "./HomeCard"

type LinkItem = { href: string; label: string; accent?: "gold" }
type LinkSection = { title: string; links: LinkItem[] }

const rowClass =
    "hover:bg-raidhub/5 group flex items-center justify-between gap-3 px-4 py-2 transition-colors"

export const Buckets = async () => {
    const manifest = await prefetchManifest()
    const { listedRaidIds, pantheonIds, activityDefinitions } = manifest
    const activePantheonIds = getActivePantheonIds(manifest)
    const activePantheonVersions = manifest.pantheonVersionIds ?? []
    const pantheonSunsetVersions = manifest.pantheonSunsetVersionIds ?? []

    const raids = listedRaidIds
        .filter(id => !pantheonIds.includes(id))
        .toSorted((a, b) => b - a)
        .map(id => activityDefinitions[id] ?? null)
        .filter((raid): raid is RaidHubActivityDefinition => raid != null)

    const epicDpIndex = raids.findIndex(raid => raid.path === "desertperpetualepic")
    const raidsBeforeEpic = epicDpIndex === -1 ? raids : raids.slice(0, epicDpIndex)
    const raidsFromEpic = epicDpIndex === -1 ? [] : raids.slice(epicDpIndex)

    const sunsetPantheonId = pantheonIds.find(id => activityDefinitions[id]?.isSunset) ?? null

    return (
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr))] items-stretch gap-3 sm:gap-4">
            {raidsBeforeEpic.map(raid => (
                <HomeRaidCard key={raid.id} raid={raid} manifest={manifest} />
            ))}
            {activePantheonVersions.length > 0 && (
                <PantheonCard
                    manifest={manifest}
                    activityId={activePantheonIds[0] ?? null}
                    versions={activePantheonVersions}
                    includeCommunityRace
                />
            )}
            {raidsFromEpic.map(raid => (
                <HomeRaidCard key={raid.id} raid={raid} manifest={manifest} />
            ))}
            {pantheonSunsetVersions.length > 0 && (
                <PantheonCard
                    manifest={manifest}
                    activityId={sunsetPantheonId}
                    versions={pantheonSunsetVersions}
                />
            )}
        </div>
    )
}

function formatReleaseDate(iso: string | null | undefined): string | null {
    if (!iso) return null

    return toCustomDateString(new Date(iso), "en-US", "UTC")
}

function SplashHeader({
    title,
    activityId,
    versionId,
    releaseDate
}: {
    title: string
    activityId?: number | null
    versionId?: number | null
    releaseDate?: string | null
}) {
    const formattedReleaseDate = formatReleaseDate(releaseDate)

    return (
        <>
            {activityId ? (
                <CloudflareActivitySplash
                    activityId={activityId}
                    versionId={versionId ?? undefined}
                    alt=""
                    fill
                    sizes="(min-width: 1408px) 25vw, (min-width: 1056px) 33vw, (min-width: 704px) 50vw, 100vw"
                    className="object-cover object-[center_30%] brightness-[0.8]"
                />
            ) : (
                <div className="bg-muted h-full w-full" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />
            <div className="absolute right-10 bottom-3 left-4 z-1 flex min-w-0 flex-col gap-0.5">
                {formattedReleaseDate ? (
                    <span className="text-[10px] font-normal tracking-wide text-white/50 uppercase tabular-nums drop-shadow-md">
                        {formattedReleaseDate}
                    </span>
                ) : null}
                <CardTitle className="truncate text-lg font-bold text-white/95 drop-shadow-md">
                    {title}
                </CardTitle>
            </div>
        </>
    )
}

function LinkRow({ href, label, accent }: LinkItem) {
    const isGold = accent === "gold"

    return (
        <Link href={href} className={cn(rowClass, isGold && "hover:bg-raidhub/8")}>
            <span
                className={cn(
                    "min-w-0 text-sm transition-colors",
                    isGold
                        ? "text-raidhub/80 group-hover:text-raidhub"
                        : "text-foreground/75 group-hover:text-raidhub"
                )}>
                {label}
            </span>
            <ChevronRight
                className={cn(
                    "size-3.5 shrink-0 transition-colors",
                    isGold
                        ? "text-raidhub/60 group-hover:text-raidhub"
                        : "text-muted-foreground/70 group-hover:text-raidhub"
                )}
            />
        </Link>
    )
}

function SplitLinkSection({ title, links }: LinkSection) {
    return (
        <div className="border-border/50 flex border-b last:border-b-0">
            <div className="border-border/50 bg-muted/25 text-foreground/85 flex w-[42%] shrink-0 items-center border-r px-4 py-2 text-sm leading-snug">
                {title}
            </div>
            <div className="divide-border/50 bg-background/25 flex min-w-0 flex-1 flex-col divide-y">
                {links.map(link => (
                    <LinkRow key={link.href} {...link} />
                ))}
            </div>
        </div>
    )
}

function HomeRaidCard({
    raid,
    manifest
}: {
    raid: RaidHubActivityDefinition
    manifest: RaidHubManifestResponse
}) {
    const sections = buildRaidSections(raid, manifest)

    return (
        <HomeCard
            header={
                <SplashHeader
                    title={raid.name}
                    activityId={raid.id}
                    releaseDate={raid.releaseDate}
                />
            }>
            {sections.map(section => (
                <SplitLinkSection key={section.title} {...section} />
            ))}
        </HomeCard>
    )
}

const PANTHEON_COMMUNITY_RACE_LINK: LinkItem = {
    href: "/leaderboards/team/custom/pantheon-community-race",
    label: "Community Race",
    accent: "gold"
}

function PantheonCard({
    manifest,
    activityId,
    versions,
    includeCommunityRace = false
}: {
    manifest: RaidHubManifestResponse
    activityId: number | null
    versions: readonly number[]
    includeCommunityRace?: boolean
}) {
    const activity = activityId != null ? manifest.activityDefinitions[activityId] : null
    const title = activity?.name ?? "The Pantheon"

    const versionGroups = versions
        .toSorted((a, b) => b - a)
        .map(version => {
            const definition = manifest.versionDefinitions[version]
            const path = definition?.path
            if (!path) return null

            return {
                title: definition.name,
                links: [
                    ...(includeCommunityRace && version === PANTHEON_COMMUNITY_RACE_VERSION_ID
                        ? [PANTHEON_COMMUNITY_RACE_LINK]
                        : []),
                    {
                        href: `/leaderboards/team/pantheon/first/${path}`,
                        label: "First Completions"
                    },
                    {
                        href: `/leaderboards/individual/pantheon/${path}/freshClears`,
                        label: "Full Clears"
                    }
                ]
            }
        })
        .filter((group): group is LinkSection => group != null)

    return (
        <HomeCard
            header={
                <SplashHeader
                    title={title}
                    activityId={activityId}
                    releaseDate={activity?.releaseDate}
                />
            }>
            {versionGroups.map(group => (
                <SplitLinkSection key={group.title} {...group} />
            ))}
        </HomeCard>
    )
}

function buildRaidSections(
    raid: RaidHubActivityDefinition,
    manifest: RaidHubManifestResponse
): LinkSection[] {
    const path = raid.path
    const team: LinkItem[] = [
        { href: `/leaderboards/team/${path}/worldfirst`, label: "World First", accent: "gold" }
    ]

    const speedrun: LinkItem[] = []
    const mapping = SpeedrunVariables[SpeedrunRaidAliases[path]?.raid ?? path]
    if (mapping?.variable) {
        for (const [type, data] of Object.entries(mapping.variable.values)) {
            speedrun.push({
                href: getSpeedrunBoardPath(path, type),
                label: data.displayName
            })
        }
    } else if (mapping) {
        speedrun.push({
            href: getSpeedrunBoardPath(path, "all"),
            label: "Any%"
        })
    }

    const isReprised = manifest.resprisedRaidIds.includes(raid.id)
    const miscBoards = (manifest.versionsForActivity[raid.id] ?? [])
        .map(versionId => manifest.versionDefinitions[versionId])
        .filter(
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
        ...(speedrun.length > 0 ? [{ title: "Speedrun", links: speedrun }] : []),
        { title: "Individual", links: individual }
    ]
}
