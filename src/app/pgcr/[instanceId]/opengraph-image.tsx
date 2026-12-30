import { notFound } from "next/navigation"
import { ImageResponse } from "next/og"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { MessageFormat } from "~/lib/i18n/messageFormat"
import { FallbackSplash } from "~/lib/pgcr/fallbackSplash"
import { getActivityParticipationPercentage, getPgcrDisplayTitle } from "~/lib/pgcr/formatting"
import { resolveModifiers } from "~/lib/pgcr/modifiers"
import { EmblemArt } from "~/lib/pgcr/og/EmblemArt"
import { ModifierArt } from "~/lib/pgcr/og/ModifierArt"
import {
    PGCR_OG_MAX_ROWS,
    PGCR_OG_SIZE,
    PgcrOgCard,
    type OgStatusKind,
    type PgcrOgCardProps
} from "~/lib/pgcr/og/PgcrOgCard"
import { getKillShare, mergeCharacterStats, rankPlayers, teamPlayers } from "~/lib/pgcr/roster"
import { getMetaData, prefetchActivity } from "~/lib/pgcr/server"
import { PGCR_TAG_MESSAGE_KEYS, getPgcrTags } from "~/lib/pgcr/tags"
import { type PGCRPageProps } from "~/lib/pgcr/types"
import { secondsToHMS } from "~/lib/presentation/formatting"
import header from "~/messages/en/pgcr-header.json"
import playerMessages from "~/messages/en/pgcr-players.json"
import ServerBungieClient from "~/services/bungie/ServerBungieClient"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import logo from "../../../../public/logo.png?inline"
import manropeBold from "./Manrope-Bold.ttf?inline"
import manropeMedium from "./Manrope-Medium.ttf?inline"

// Next 15 no longer caches fetches by default; keep the Next 14 behavior for these image routes.
export const fetchCache = "default-cache"
export const revalidate = 86400

const fontData = (inline: string) => Buffer.from(inline.split(",")[1], "base64")

const statuses = (activity: RaidHubInstanceExtended): OgStatusKind[] => {
    const kinds: OgStatusKind[] = [activity.completed ? "cleared" : "notCleared"]
    if (!activity.fresh) kinds.push(activity.fresh === null ? "uncertain" : "checkpoint")
    if (activity.isBlacklisted) kinds.push("blacklisted")
    return kinds
}

export default async function Image(props: PGCRPageProps) {
    const { instanceId } = await props.params
    const [activity, manifest] = await Promise.all([
        prefetchActivity(instanceId),
        prefetchManifest()
    ])
    if (!activity) {
        notFound()
    }

    const displayName = (player: (typeof activity.players)[number]) =>
        getBungieDisplayName(player.playerInfo, { excludeCode: true })
    const emblemArt = new EmblemArt(
        new ServerBungieClient({ next: { revalidate: 86400 }, timeout: 4000 })
    )
    const playersOnTeam = teamPlayers(activity.players)
    const ranked = rankPlayers(playersOnTeam)
    const teamKills = playersOnTeam.reduce(
        (total, player) => total + mergeCharacterStats(player).kills,
        0
    )
    const players = await Promise.all(
        ranked.slice(0, PGCR_OG_MAX_ROWS).map(async ({ player }) => {
            const { playerInfo, characters } = player
            const stats = mergeCharacterStats(player)
            const emblemHash = characters[0]?.emblemHash
            return {
                id: playerInfo.membershipId,
                name: displayName(player),
                completed: player.completed,
                classHashes: characters.flatMap(c => (c.classHash ? [c.classHash] : [])),
                emblem: emblemHash ? await emblemArt.find(emblemHash) : null,
                fallbackIcon: bungieProfileIconUrl(playerInfo.iconPath),
                kills: stats.kills.toLocaleString("en-US"),
                deaths: stats.deaths.toLocaleString("en-US"),
                assists: stats.assists.toLocaleString("en-US"),
                killShare: `${getKillShare(stats, teamKills).toFixed(1)}%`,
                time: secondsToHMS(Math.min(stats.timePlayedSeconds, activity.duration), false),
                participation: (percent => (percent == null ? null : `${percent}%`))(
                    getActivityParticipationPercentage(stats.timePlayedSeconds, activity.duration)
                )
            }
        })
    )

    const modifierArt = new ModifierArt(url =>
        fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(4000) })
    )
    const modifiers = (
        await Promise.all(
            resolveModifiers(activity.modifierHashes, manifest.modifiers).map(
                async ({ name, iconPath }) => ({ name, icon: await modifierArt.find(iconPath) })
            )
        )
    ).flatMap(({ name, icon }) => (icon ? [{ name, icon }] : []))

    const selectedFeats = activity.skullHashes.filter(hash =>
        manifest.feats.some(feat => feat.skullHash === hash)
    )
    const tags: PgcrOgCardProps["tags"] = []
    if (activity.metadata.isRaid) {
        tags.push({
            label: activity.isContest ? header["badge.contest"] : activity.metadata.versionName,
            tone: "grey"
        })
    }
    if (activity.difficultyTier === "adventure") {
        tags.push({ label: header["badge.adventure"], tone: "orange" })
    }
    getPgcrTags(
        { ...activity, versionName: activity.metadata.versionName },
        versionId => manifest.versionDefinitions[versionId]?.isChallengeMode ?? false,
        manifest.feats.length > 0 && selectedFeats.length === manifest.feats.length
    ).forEach(({ tag, placement }) => {
        const key = PGCR_TAG_MESSAGE_KEYS[tag as keyof typeof PGCR_TAG_MESSAGE_KEYS]
        const label = key ? header[key] : tag
        tags.push({
            label: placement != null ? `${label} #${placement}` : label,
            tone: "orange"
        })
    })
    const playerCountTag =
        activity.playerCount > 3 || !activity.completed
            ? MessageFormat.format(header["players.badge"], { count: activity.playerCount })
            : null

    const firstClears = playersOnTeam.filter(p => p.isFirstClear)

    const imageVariants = manifest.splashUrls[activity.activityId]
    const splashUrl =
        imageVariants?.find(v => v.size === "large")?.url ??
        imageVariants?.find(v => v.size === "medium")?.url ??
        imageVariants?.[0]?.url ??
        FallbackSplash

    return new ImageResponse(
        (
            <PgcrOgCard
                title={getPgcrDisplayTitle(activity.metadata)}
                date={getMetaData(activity).dateString}
                duration={secondsToHMS(activity.duration, false)}
                splashUrl={splashUrl}
                logoUrl={logo}
                statuses={statuses(activity)}
                tags={tags}
                modifiers={modifiers}
                columns={{
                    player: playerMessages["table.player"],
                    kills: playerMessages["table.kills"],
                    deaths: playerMessages["table.deaths"],
                    assists: playerMessages["table.assists"],
                    killShare: playerMessages["table.killShare"],
                    time: playerMessages["table.time"]
                }}
                playerCountTag={playerCountTag}
                players={players}
                firstClear={
                    firstClears.length
                        ? {
                              label: playerMessages["badge.firstClear"],
                              names: firstClears.slice(0, PGCR_OG_MAX_ROWS).map(displayName)
                          }
                        : null
                }
            />
        ),
        {
            ...PGCR_OG_SIZE,
            // ImageResponse otherwise marks the image immutable for a year.
            headers: { "cache-control": `public, max-age=${revalidate}` },
            fonts: [
                { name: "Manrope", data: fontData(manropeMedium), style: "normal", weight: 500 },
                { name: "Manrope", data: fontData(manropeBold), style: "normal", weight: 700 }
            ]
        }
    )
}

export const size = PGCR_OG_SIZE
export const contentType = "image/png"
