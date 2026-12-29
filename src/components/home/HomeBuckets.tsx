"use client"

import { ChevronRight } from "lucide-react"
import { useMemo, useState } from "react"
import Link from "~/components/Link"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import type { SiteLanguage } from "~/lib/i18n/siteLanguages"
import type { Translator } from "~/lib/i18n/translator"
import {
    PANTHEON_COMMUNITY_RACE_VERSION_ID,
    PANTHEON_V2_FULL_VERSION_IDS
} from "~/lib/manifest/pantheon"
import { getSpeedrunBoardPath } from "~/lib/speedrun/speedrun-com-board"
import { SpeedrunRaidAliases, SpeedrunVariables } from "~/lib/speedrun/speedrun-com-mappings"
import { cn } from "~/lib/tw"
import home from "~/messages/en/home.json"
import type { RaidHubActivityDefinition } from "~/services/raidhub/types"
import { Card, CardArt, CardArtCaption } from "~/shad/card"
import { CloudflareActivitySplash } from "../CloudflareImage"

type LinkItem = { href: string; label: string; accent?: "gold" }
type LinkSection = { title: string; links: LinkItem[] }

const collapseClass = "overflow-hidden transition-all duration-200"

export const Buckets = () => {
    const {
        listedRaidIds,
        pantheonIds,
        activePantheonIds,
        activePantheonVersions,
        pantheonSunsetVersions,
        getActivityDefinition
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

    const sunsetReleaseDate =
        sunsetPantheonId != null ? getActivityDefinition(sunsetPantheonId)?.releaseDate : null
    const sunsetIndex = sunsetReleaseDate
        ? raidsFromEpic.findIndex(
              raid => raid.releaseDate != null && raid.releaseDate < sunsetReleaseDate
          )
        : -1
    const raidsBeforeSunset =
        sunsetIndex === -1 ? raidsFromEpic : raidsFromEpic.slice(0, sunsetIndex)
    const raidsAfterSunset = sunsetIndex === -1 ? [] : raidsFromEpic.slice(sunsetIndex)
    const sunsetCard = pantheonSunsetVersions.length > 0 && (
        <PantheonCard activityId={sunsetPantheonId} versions={pantheonSunsetVersions} />
    )

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 [&>*]:h-full">
            {raidsBeforeEpic.map(raid => (
                <RaidCard key={raid.id} raid={raid} />
            ))}
            {activePantheonVersions.length > 0 && (
                <PantheonCard
                    activityId={activePantheonIds[0] ?? null}
                    versions={activePantheonVersions}
                    includeCommunityRace
                    wide
                />
            )}
            {raidsBeforeSunset.map(raid => (
                <RaidCard key={raid.id} raid={raid} />
            ))}
            {sunsetCard}
            {raidsAfterSunset.map(raid => (
                <RaidCard key={raid.id} raid={raid} />
            ))}
        </div>
    )
}

function formatReleaseDate(iso: string | null | undefined, language: SiteLanguage): string | null {
    if (!iso) return null

    return new Date(iso).toLocaleDateString(language === "en" ? "en-US" : language, {
        month: "long",
        day: "numeric",
        year: "numeric"
    })
}

function SplashHeader({
    title,
    activityId,
    versionId,
    releaseDate,
    expanded,
    onToggle,
    className
}: {
    className?: string
    title: string
    activityId?: number | null
    versionId?: number | null
    releaseDate?: string | null
    expanded: boolean
    onToggle: () => void
}) {
    const { language } = useTranslations("home", home)
    const formattedReleaseDate = formatReleaseDate(releaseDate, language)

    return (
        <CardArt className={cn("cursor-pointer md:cursor-default", className)} onClick={onToggle}>
            {activityId ? (
                <CloudflareActivitySplash
                    activityId={activityId}
                    versionId={versionId ?? undefined}
                    alt=""
                    fill
                    sizes="(min-width: 1536px) 25vw, (min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover object-[center_30%]"
                />
            ) : (
                <div className="bg-muted h-full w-full" />
            )}
            <CardArtCaption
                className="max-md:right-10"
                label={formattedReleaseDate}
                title={title}
            />
            <ChevronRight
                className={cn(
                    "absolute right-4 bottom-3.5 z-1 size-4 text-white/70 transition-transform md:hidden",
                    expanded && "rotate-90"
                )}
            />
        </CardArt>
    )
}

function LinkRow({ href, label, accent }: LinkItem) {
    return (
        <Link
            href={href}
            className={cn(
                "hover:text-foreground whitespace-nowrap hover:underline",
                accent === "gold" ? "text-raidhub" : "text-foreground"
            )}>
            {label}
        </Link>
    )
}

function SplitLinkSection({
    title,
    links,
    row = false,
    wideLabel = false
}: LinkSection & { row?: boolean; wideLabel?: boolean }) {
    return (
        <div className={cn("min-w-0 px-3 py-2.5", row && "flex items-baseline gap-4 px-4 py-2")}>
            <div
                className={cn(
                    "text-muted-foreground text-xs leading-5 font-semibold tracking-wider uppercase",
                    row ? cn("shrink-0", wideLabel ? "w-40" : "w-24") : "mb-1"
                )}>
                {title}
            </div>
            <div className="flex flex-col text-sm leading-6">
                {links.map(link => (
                    <LinkRow key={link.href} {...link} />
                ))}
            </div>
        </div>
    )
}

function RaidCard({ raid }: { raid: RaidHubActivityDefinition }) {
    const { t } = useTranslations("home", home)
    const { resprisedRaidIds, getVersionsForActivity, getVersionString } = useRaidHubManifest()
    const [expanded, setExpanded] = useState(false)
    const sections = useMemo(
        () =>
            buildRaidSections(raid, resprisedRaidIds, getVersionsForActivity, t, getVersionString),
        [raid, resprisedRaidIds, getVersionsForActivity, getVersionString, t]
    )

    return (
        <Card className="gap-0">
            <SplashHeader
                title={raid.name}
                activityId={raid.id}
                releaseDate={raid.releaseDate}
                expanded={expanded}
                onToggle={() => setExpanded(e => !e)}
            />
            <div
                className={cn(
                    "border-line divide-line flex flex-col divide-y border-t",
                    collapseClass,
                    expanded
                        ? "max-md:max-h-[2000px] max-md:opacity-100"
                        : "max-md:h-0 max-md:max-h-0 max-md:border-t-0 max-md:opacity-0"
                )}>
                {sections.map(section => (
                    <SplitLinkSection key={section.title} row {...section} />
                ))}
            </div>
        </Card>
    )
}

function PantheonCard({
    activityId,
    versions,
    includeCommunityRace = false,
    wide = false
}: {
    activityId: number | null
    versions: readonly number[]
    includeCommunityRace?: boolean
    wide?: boolean
}) {
    const { t } = useTranslations("home", home)
    const { getActivityDefinition, getVersionString, getUrlPathForVersion } = useRaidHubManifest()
    const [expanded, setExpanded] = useState(false)
    const title =
        (activityId != null ? getActivityDefinition(activityId)?.name : null) ??
        t("raids.pantheonTitle")
    const releaseDate = activityId != null ? getActivityDefinition(activityId)?.releaseDate : null

    const versionGroups = useMemo(() => {
        const allEntries = versions
            .toSorted((a, b) => b - a)
            .flatMap(version => {
                const path = getUrlPathForVersion(version)
                return path ? [{ version, path, name: getVersionString(version) }] : []
            })
        const fullVersions = allEntries.filter(e => PANTHEON_V2_FULL_VERSION_IDS.has(e.version))
        const entries = fullVersions.length > 0 ? fullVersions : allEntries

        const groups: LinkSection[] = [
            {
                title: t("raids.firstCompletions"),
                links: [
                    ...(includeCommunityRace &&
                    allEntries.some(e => e.version === PANTHEON_COMMUNITY_RACE_VERSION_ID)
                        ? [
                              {
                                  href: "/leaderboards/team/custom/pantheon-community-race",
                                  label: t("raids.gauntletRace"),
                                  accent: "gold" as const
                              }
                          ]
                        : []),
                    ...entries.map(e => ({
                        href: `/leaderboards/team/pantheon/first/${e.path}`,
                        label: e.name
                    }))
                ]
            },
            {
                title: t("raids.fullClears"),
                links: entries.map(e => ({
                    href: `/leaderboards/individual/pantheon/${e.path}/freshClears`,
                    label: e.name
                }))
            }
        ]

        return groups.filter(group => group.links.length > 0)
    }, [versions, getVersionString, getUrlPathForVersion, includeCommunityRace, t])

    return (
        <Card className={cn("gap-0", wide && "md:col-span-full md:flex-row")}>
            <SplashHeader
                className={cn(
                    wide &&
                        "md:h-auto md:min-h-32 md:w-[calc((100%-1rem)/2)] md:shrink-0 xl:w-[calc((100%-2rem)/3)]"
                )}
                title={title}
                activityId={activityId}
                releaseDate={releaseDate}
                expanded={expanded}
                onToggle={() => setExpanded(e => !e)}
            />
            <div
                className={cn(
                    "border-line divide-line flex flex-col divide-y border-t",
                    wide && "md:flex-1 md:border-t-0 md:border-l",
                    collapseClass,
                    expanded
                        ? "max-md:max-h-[2000px] max-md:opacity-100"
                        : "max-md:h-0 max-md:max-h-0 max-md:border-t-0 max-md:opacity-0"
                )}>
                {versionGroups.map(group => (
                    <SplitLinkSection key={group.title} row wideLabel {...group} />
                ))}
            </div>
        </Card>
    )
}

function buildRaidSections(
    raid: RaidHubActivityDefinition,
    resprisedRaidIds: readonly number[],
    getVersionsForActivity: (
        activityId: number
    ) => readonly { id: number; path: string; name: string; isChallengeMode: boolean }[],
    t: Translator<typeof home>["text"],
    getVersionString: (versionId: number) => string
): LinkSection[] {
    const path = raid.path
    const team: LinkItem[] = [
        {
            href: `/leaderboards/team/${path}/worldfirst`,
            label: t("raids.worldFirst"),
            accent: "gold"
        }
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
            label: t("raids.anyPercent")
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
            label: t("raids.firstVersion", {
                version: version.id === 1 ? t("raids.normalContest") : getVersionString(version.id)
            })
        })
    }

    const individual: LinkItem[] = [
        { href: `/leaderboards/individual/${path}/freshClears`, label: t("raids.fullClears") },
        { href: `/leaderboards/individual/${path}/clears`, label: t("raids.anyClears") },
        { href: `/leaderboards/individual/${path}/sherpas`, label: t("raids.sherpas") }
    ]

    return [
        { title: t("raids.team"), links: team },
        ...(speedrun.length > 0 ? [{ title: t("raids.speedrun"), links: speedrun }] : []),
        { title: t("raids.individual"), links: individual }
    ]
}
