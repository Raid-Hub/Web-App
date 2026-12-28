"use client"

import Link from "next/link"
import { useState } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { PANTHEON_V2_FULL_VERSION_IDS } from "~/lib/manifest/pantheon"
import { cn } from "~/lib/tw"
import header from "~/messages/en/header.json"
import { MenuArtLink } from "./MenuArtLink"

export const RaidsMenu = () => {
    const { t, language } = useTranslations("header", header)
    const {
        listedRaidIds,
        pantheonIds,
        sunsetRaidIds,
        getActivityDefinition,
        getVersionsForActivity,
        getUrlPathForVersion
    } = useRaidHubManifest()
    const [previewIds, setPreviewIds] = useState<{ current: number; previous: number } | null>(null)

    const firstCompletionsPath = (activityId: number, activityPath: string) => {
        if (!pantheonIds.includes(activityId))
            return `/leaderboards/team/${activityPath}/worldfirst`

        const versionIds = getVersionsForActivity(activityId)
            .map(version => version.id)
            .toSorted((a, b) => b - a)
        const versionId =
            versionIds.find(id => PANTHEON_V2_FULL_VERSION_IDS.has(id)) ?? versionIds[0]
        const versionPath = getUrlPathForVersion(versionId)

        return versionPath && `/leaderboards/team/pantheon/first/${versionPath}`
    }

    const raids = [...new Set([...listedRaidIds, ...pantheonIds])]
        .flatMap(activityId => {
            const activity = getActivityDefinition(activityId)
            const href = activity && firstCompletionsPath(activityId, activity.path)

            return href ? [{ ...activity, href }] : []
        })
        .toSorted((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? ""))

    const previewRaid = raids.find(raid => raid.id === previewIds?.current) ?? raids[0]
    if (!previewRaid) return null

    const showPreview = (raidId: number) => {
        if (raidId === previewRaid.id) return

        setPreviewIds({ current: raidId, previous: previewRaid.id })
    }

    const releaseDate =
        previewRaid.releaseDate &&
        new Date(previewRaid.releaseDate).toLocaleDateString(
            language === "en" ? "en-US" : language,
            { month: "long", day: "numeric", year: "numeric" }
        )

    const isPantheon = (raid: { id: number }) => pantheonIds.includes(raid.id)
    const isVaulted = (raid: { id: number }) => sunsetRaidIds.includes(raid.id)
    const currentRaids = raids.filter(raid => !isPantheon(raid) && !isVaulted(raid))
    const vaultedRaids = raids.filter(raid => !isPantheon(raid) && isVaulted(raid))
    const pantheons = raids
        .filter(isPantheon)
        .map(raid => ({ ...raid, name: raid.name.replace(/^[^:]+: /, "") }))

    const groupProps = { previewId: previewRaid.id, onPreview: showPreview }

    // The previous splash stays underneath so the frame is never empty while the next one loads.
    const splashIds = [...new Set([previewIds?.previous ?? previewRaid.id, previewRaid.id])]

    return (
        <div className="grid gap-3 lg:grid-cols-[22rem_1fr]">
            <MenuArtLink
                href={previewRaid.href}
                title={previewRaid.name}
                description={releaseDate}
                className="max-lg:h-40">
                {splashIds.map(raidId => (
                    <CloudflareActivitySplash
                        key={raidId}
                        activityId={raidId}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 1200px, 100vw"
                        className="object-center"
                    />
                ))}
            </MenuArtLink>
            <div className="grid grid-cols-2 gap-x-4 lg:grid-cols-[6fr_5fr]">
                <RaidGroup title={t("raids.current")} raids={currentRaids} {...groupProps} />
                <div className="flex flex-col gap-6">
                    <RaidGroup title={t("raids.pantheon")} raids={pantheons} {...groupProps} />
                    <RaidGroup title={t("raids.vaulted")} raids={vaultedRaids} {...groupProps} />
                </div>
            </div>
        </div>
    )
}

const RaidGroup = (props: {
    title: string
    raids: { id: number; name: string; href: string }[]
    previewId: number
    onPreview: (raidId: number) => void
}) => (
    <section>
        <h3 className="border-line-strong text-muted-foreground mb-1.5 border-b px-3 pb-2 text-sm">
            {props.title}
        </h3>
        <ul>
            {props.raids.map(raid => (
                <li key={raid.id}>
                    <Link
                        href={raid.href}
                        onPointerEnter={() => props.onPreview(raid.id)}
                        onFocus={() => props.onPreview(raid.id)}
                        className={cn(
                            "hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background flex min-h-9 items-center rounded-sm px-3 py-1 text-[0.9375rem] leading-5 font-semibold outline-none max-lg:min-h-10",
                            raid.id === props.previewId && "lg:bg-white/10"
                        )}>
                        {raid.name}
                    </Link>
                </li>
            ))}
        </ul>
    </section>
)
