"use client"

import Image from "next/image"
import Link from "next/link"
import { useLocale } from "~/components/providers/LocaleManager"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"
import { bungieProfileIconUrl } from "~/util/destiny"
import { getBungieDisplayName } from "~/util/destiny/getBungieDisplayName"
import { formattedTimeSince } from "~/util/presentation/formatting"

export const SinglePlayerSearchResult = (props: {
    size: number
    player: RaidHubPlayerInfo
    noLink?: boolean
    handleSelect?: () => void
}) => {
    const { locale } = useLocale()
    const containerClassName = "cursor-pointer hover:bg-fg-orange/60"
    const containerStyle = { padding: `${props.size * 0.25}em` }
    const content = (
        <div
            className="flex flex-wrap items-center justify-start"
            style={{ padding: `${props.size / 2}rem`, gap: `${props.size / 2}rem` }}>
            <Image
                src={bungieProfileIconUrl(props.player.iconPath)}
                alt={getBungieDisplayName(props.player)}
                unoptimized
                width={96}
                height={96}
                style={{
                    borderRadius: `${props.size}px`,
                    width: `${props.size * 32}px`,
                    height: `${props.size * 32}px`
                }}
            />
            <div
                className="flex flex-col items-start justify-center"
                style={{ gap: `${props.size / 2}rem` }}>
                <span
                    className="text-fg-primary"
                    style={{ fontSize: `${0.4 + props.size * 0.4}rem` }}>
                    {getBungieDisplayName(props.player)}
                </span>
                {props.player.lastSeen && (
                    <span
                        className="text-fg-secondary"
                        style={{ fontSize: `${0.2 + props.size * 0.4}rem` }}>
                        {formattedTimeSince(new Date(props.player.lastSeen), locale)}
                    </span>
                )}
            </div>
        </div>
    )

    return props.noLink ? (
        <div className={containerClassName} style={containerStyle} onClick={props.handleSelect}>
            {content}
        </div>
    ) : (
        <Link
            href={`/profile/${props.player.membershipId}`}
            className={containerClassName}
            style={containerStyle}
            onClick={props.handleSelect}>
            {content}
        </Link>
    )
}
