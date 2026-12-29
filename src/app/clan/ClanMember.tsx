"use client"

import { type GroupMember } from "bungie-net-core/models"
import Image from "next/image"
import { useMemo } from "react"
import Link from "~/components/Link"
import { useLocale } from "~/components/providers/LocaleManager"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { formattedTimeSince } from "~/lib/presentation/dates"
import { formattedNumber, secondsToYDHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import clan from "~/messages/en/clan.json"
import { type RaidHubClanMemberStats, type RaidHubPlayerInfo } from "~/services/raidhub/types"

export interface ClanMemberProps {
    bungie: GroupMember
    raidhub: RaidHubPlayerInfo | null
    stats: RaidHubClanMemberStats | null
    statKey: keyof RaidHubClanMemberStats | "joinDate" | "lastSeen"
}

export const ClanMember = ({ bungie, raidhub, stats, statKey }: ClanMemberProps) => {
    const formatLocale = useFormatLocale()
    const { locale } = useLocale()
    const { t } = useTranslations("clan", clan)
    const displayName = getBungieDisplayName(raidhub ?? bungie.destinyUserInfo)
    const statValue = useMemo(() => {
        switch (statKey) {
            case "joinDate":
                return new Date(bungie.joinDate).toLocaleDateString(locale, {
                    year: "2-digit",
                    month: "2-digit",
                    day: "2-digit"
                })
            case "lastSeen":
                return bungie.isOnline
                    ? t("member.now")
                    : raidhub?.lastSeen
                      ? formattedTimeSince(new Date(raidhub.lastSeen), locale)
                      : t("member.never")
            case "totalTimePlayedSeconds":
                return secondsToYDHMS(stats?.totalTimePlayedSeconds ?? 0, 3, formatLocale)
            default:
                return formattedNumber(stats?.[statKey] ?? 0, locale, 3)
        }
    }, [
        bungie.joinDate,
        bungie.isOnline,
        formatLocale,
        locale,
        raidhub?.lastSeen,
        statKey,
        stats,
        t
    ])
    return (
        <Link
            href={`/profile/${bungie.destinyUserInfo.membershipId}`}
            className={cn(
                "border-line hover:bg-raise text-foreground relative flex items-center gap-4 border-b px-3 py-2 text-start transition-colors",
                displayName.length > 25 && "col-span-2"
            )}>
            <div className="relative size-10 shrink-0">
                <Image
                    src={bungieProfileIconUrl(
                        raidhub?.iconPath ??
                            bungie.destinyUserInfo?.iconPath ??
                            bungie.bungieNetUserInfo.iconPath
                    )}
                    alt={t("member.icon")}
                    unoptimized
                    fill
                />
            </div>
            <div className="min-w-0 flex-1">
                <div className="truncate text-sm">{displayName}</div>
                <div className="text-muted-foreground text-xs tabular-nums">{statValue}</div>
            </div>
            {bungie.memberType > 2 && (
                <svg
                    viewBox="0 0 1024 1024"
                    height="1em"
                    width="1em"
                    className={cn(
                        "shrink-0 fill-current",
                        bungie.memberType === 5 ? "text-raidhub" : "text-subtle"
                    )}>
                    <path d="M908.1 353.1l-253.9-36.9L540.7 86.1c-3.1-6.3-8.2-11.4-14.5-14.5-15.8-7.8-35-1.3-42.9 14.5L369.8 316.2l-253.9 36.9c-7 1-13.4 4.3-18.3 9.3a32.05 32.05 0 00.6 45.3l183.7 179.1-43.4 252.9a31.95 31.95 0 0046.4 33.7L512 754l227.1 119.4c6.2 3.3 13.4 4.4 20.3 3.2 17.4-3 29.1-19.5 26.1-36.9l-43.4-252.9 183.7-179.1c5-4.9 8.3-11.3 9.3-18.3 2.7-17.5-9.5-33.7-27-36.3z" />
                </svg>
            )}
        </Link>
    )
}
