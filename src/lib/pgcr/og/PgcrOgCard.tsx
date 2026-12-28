/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */
import { type ReactNode } from "react"
import { HUNTER_PATH, HUNTER_VIEW_BOX } from "~/components/icons/Hunter"
import { TITAN_PATH, TITAN_VIEW_BOX } from "~/components/icons/Titan"
import { WARLOCK_PATH, WARLOCK_VIEW_BOX } from "~/components/icons/Warlock"
import { OG_THEME } from "~/lib/og/theme"
import { type EmblemImages } from "./EmblemArt"

export const PGCR_OG_SIZE = { width: 1200, height: 630 }
export const PGCR_OG_MAX_ROWS = 6

type OgTagTone = "orange" | "yellow" | "green" | "grey"

export type OgStatusKind = "cleared" | "notCleared" | "checkpoint" | "uncertain" | "blacklisted"

interface OgPlayer {
    id: string
    name: string
    completed: boolean
    classHashes: number[]
    emblem: EmblemImages | null
    fallbackIcon: string
    kills: string
    deaths: string
    assists: string
    killShare: string
    time: string
    participation: string | null
}

export interface PgcrOgCardProps {
    title: string
    date: string
    duration: string
    splashUrl: string
    logoUrl: string
    statuses: OgStatusKind[]
    tags: { label: string; tone: OgTagTone }[]
    columns: {
        player: string
        kills: string
        deaths: string
        assists: string
        killShare: string
        time: string
    }
    playerCountTag: string | null
    players: OgPlayer[]
    mvp: { label: string; name: string } | null
    firstClear: { label: string; names: string[] } | null
}

const CLASS_ICONS: Record<number, { path: string; viewBox: string }> = {
    3655393761: { path: TITAN_PATH, viewBox: TITAN_VIEW_BOX },
    671679327: { path: HUNTER_PATH, viewBox: HUNTER_VIEW_BOX },
    2271682572: { path: WARLOCK_PATH, viewBox: WARLOCK_VIEW_BOX }
}

const STATUS = {
    cleared: {
        color: OG_THEME["color-status-success"],
        path: "M20 6L9 17l-5-5"
    },
    notCleared: {
        color: OG_THEME["color-status-error"],
        path: "M18 6L6 18 M6 6l12 12"
    },
    checkpoint: {
        color: OG_THEME["color-status-checkpoint"],
        path: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0 M12 7a3 3 0 1 0 0 6a3 3 0 1 0 0-6"
    },
    uncertain: {
        color: OG_THEME["color-status-uncertain"],
        path: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0 M12 7a3 3 0 1 0 0 6a3 3 0 1 0 0-6"
    },
    blacklisted: {
        color: OG_THEME["color-status-warning"],
        path: "M21.73 18l-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3 M12 9v4 M12 17h.01"
    }
} as const satisfies Record<OgStatusKind, { color: string; path: string }>

const Tag = ({ tone, children }: { tone: OgTagTone; children: ReactNode }) => (
    <div
        style={{
            display: "flex",
            padding: "3px 10px",
            borderRadius: 9,
            fontSize: 19,
            fontWeight: 700,
            backgroundColor: OG_THEME[`tag-${tone}`],
            color: OG_THEME[`tag-${tone}-foreground`]
        }}>
        {children}
    </div>
)

/** Solid fill with a dark glyph, so the result still reads when the image is shown as a thumbnail. */
const StatusIcon = ({ kind }: { kind: OgStatusKind }) => (
    <div
        style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 54,
            height: 54,
            borderRadius: 27,
            backgroundColor: STATUS[kind].color
        }}>
        <svg
            width={36}
            height={36}
            viewBox="0 0 24 24"
            fill="none"
            stroke={OG_THEME.deep}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round">
            <path d={STATUS[kind].path} />
        </svg>
    </div>
)

const CARD_INSET = 20
const CARD_WIDTH = PGCR_OG_SIZE.width - CARD_INSET * 2
const CARD_HEIGHT = PGCR_OG_SIZE.height - CARD_INSET * 2
const ROW_HEIGHT = 56
const BANNER_HEIGHT = 44
const COLUMN_HEADER_HEIGHT = 40
const COLUMN_WIDTHS = { kills: 90, deaths: 100, assists: 110, killShare: 130, time: 130 }

const cellStyle = (width: number) =>
    ({ display: "flex", justifyContent: "flex-end", width }) as const

const statStyle = (width: number) =>
    ({ ...cellStyle(width), fontSize: 24, fontWeight: 700 }) as const

const PlayerRow = ({ player }: { player: OgPlayer }) => {
    const textColor = player.completed ? OG_THEME.foreground : OG_THEME.subtle

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                height: ROW_HEIGHT,
                padding: "0 24px",
                borderTop: `1px solid ${OG_THEME.rule}`,
                position: "relative",
                color: textColor
            }}>
            {player.emblem && (
                <img
                    src={player.emblem.banner}
                    width={CARD_WIDTH}
                    height={ROW_HEIGHT}
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        objectFit: "cover",
                        opacity: player.completed ? 0.22 : 0.05
                    }}
                />
            )}
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundImage:
                        "linear-gradient(to right, rgba(0,0,0,0), rgba(0,0,0,0.55), rgba(0,0,0,0.9))"
                }}
            />
            <img
                src={player.emblem?.icon ?? player.fallbackIcon}
                width={40}
                height={40}
                style={{ opacity: player.completed ? 1 : 0.4 }}
            />
            <div
                style={{
                    display: "flex",
                    gap: 4,
                    marginLeft: 16
                }}>
                {player.classHashes.map((hash, i) =>
                    CLASS_ICONS[hash] ? (
                        <svg key={i} width={30} height={30} viewBox={CLASS_ICONS[hash].viewBox}>
                            <path
                                fill={
                                    player.completed
                                        ? OG_THEME["muted-foreground"]
                                        : OG_THEME.subtle
                                }
                                d={CLASS_ICONS[hash].path}
                            />
                        </svg>
                    ) : null
                )}
            </div>
            <div style={{ display: "flex", flex: 1, alignItems: "center", marginLeft: 12 }}>
                <div style={{ display: "flex", fontSize: 26, fontWeight: 500 }}>{player.name}</div>
            </div>
            <div style={statStyle(COLUMN_WIDTHS.kills)}>{player.kills}</div>
            <div style={statStyle(COLUMN_WIDTHS.deaths)}>{player.deaths}</div>
            <div style={statStyle(COLUMN_WIDTHS.assists)}>{player.assists}</div>
            <div style={statStyle(COLUMN_WIDTHS.killShare)}>{player.killShare}</div>
            <div
                style={{
                    ...cellStyle(COLUMN_WIDTHS.time),
                    flexDirection: "column",
                    alignItems: "flex-end"
                }}>
                <div style={{ display: "flex", fontSize: 22, fontWeight: 700 }}>{player.time}</div>
                {player.participation && (
                    <div style={{ display: "flex", fontSize: 16, color: OG_THEME.subtle }}>
                        {player.participation}
                    </div>
                )}
            </div>
        </div>
    )
}

const Banner = ({
    tone,
    label,
    names,
    grow
}: {
    tone: "yellow" | "green"
    label: string
    names: string[]
    grow: boolean
}) => (
    <div
        style={{
            display: "flex",
            flex: grow ? 1 : "none",
            alignItems: "center",
            gap: 16,
            padding: "0 24px",
            position: "relative",
            overflow: "hidden"
        }}>
        <div
            style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: 0.1,
                backgroundColor: OG_THEME[`tag-${tone}`]
            }}
        />
        <div
            style={{
                display: "flex",
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 1,
                textTransform: "uppercase",
                color: OG_THEME[`tag-${tone}`]
            }}>
            {label}
        </div>
        {names.map((name, i) => (
            <div key={i} style={{ display: "flex", fontSize: 22, fontWeight: 500 }}>
                {name}
            </div>
        ))}
    </div>
)

const bannerHeight = ({ mvp, firstClear }: PgcrOgCardProps) =>
    (mvp ?? firstClear) ? BANNER_HEIGHT : 0

/** Keeps the title and its status icons on one line, left of the logo. */
const titleSize = (title: string, icons: number) =>
    Math.min(54, Math.floor((930 - icons * 74) / (title.length * 0.51)))

export const PgcrOgCard = (props: PgcrOgCardProps) => (
    <div
        style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            height: "100%",
            padding: CARD_INSET,
            fontFamily: "Manrope",
            backgroundImage: OG_THEME["site-gradient"],
            color: OG_THEME.foreground
        }}>
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                border: `1px solid ${OG_THEME.line}`,
                backgroundColor: OG_THEME.deep,
                overflow: "hidden"
            }}>
            <div style={{ display: "flex", flex: 1, position: "relative", overflow: "hidden" }}>
                <img
                    src={props.splashUrl}
                    width={CARD_WIDTH}
                    height={
                        CARD_HEIGHT -
                        COLUMN_HEADER_HEIGHT -
                        props.players.length * ROW_HEIGHT -
                        bannerHeight(props)
                    }
                    style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }}
                />
                <div
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundImage:
                            "linear-gradient(to right, rgba(0,0,0,0.9), rgba(0,0,0,0.7), rgba(0,0,0,0.5))"
                    }}
                />
                <div
                    style={{
                        display: "flex",
                        position: "absolute",
                        top: 20,
                        right: 24,
                        alignItems: "center",
                        gap: 12
                    }}>
                    <img src={props.logoUrl} width={40} height={40} />
                    <div
                        style={{
                            display: "flex",
                            fontSize: 28,
                            fontWeight: 700,
                            color: OG_THEME.raidhub
                        }}>
                        RaidHub
                    </div>
                </div>
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        position: "relative",
                        width: "100%",
                        padding: "0 24px"
                    }}>
                    <div
                        style={{
                            display: "flex",
                            fontSize: 22,
                            color: OG_THEME["muted-foreground"]
                        }}>
                        {props.date}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                        <div
                            style={{
                                display: "flex",
                                fontSize: titleSize(props.title, props.statuses.length),
                                fontWeight: 700,
                                whiteSpace: "nowrap"
                            }}>
                            {props.title}
                        </div>
                        {props.statuses.map(kind => (
                            <StatusIcon key={kind} kind={kind} />
                        ))}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8 }}>
                        {props.tags.map(tag => (
                            <Tag key={tag.label} tone={tag.tone}>
                                {tag.label}
                            </Tag>
                        ))}
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <svg
                                width={24}
                                height={24}
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke={OG_THEME.foreground}
                                strokeWidth={2}
                                strokeLinecap="round">
                                <path d="M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20 M12 6v6l4 2" />
                            </svg>
                            <div style={{ display: "flex", fontSize: 26, fontWeight: 500 }}>
                                {props.duration}
                            </div>
                        </div>
                        {props.playerCountTag && <Tag tone="grey">{props.playerCountTag}</Tag>}
                    </div>
                </div>
            </div>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    height: COLUMN_HEADER_HEIGHT,
                    padding: "0 24px",
                    borderTop: `1px solid ${OG_THEME.rule}`,
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    color: OG_THEME.subtle
                }}>
                <div style={{ display: "flex", flex: 1 }}>{props.columns.player}</div>
                {(["kills", "deaths", "assists", "killShare", "time"] as const).map(column => (
                    <div key={column} style={cellStyle(COLUMN_WIDTHS[column])}>
                        {props.columns[column]}
                    </div>
                ))}
            </div>
            {props.players.map(player => (
                <PlayerRow key={player.id} player={player} />
            ))}
            {(props.mvp ?? props.firstClear) && (
                <div
                    style={{
                        display: "flex",
                        height: BANNER_HEIGHT,
                        borderTop: `1px solid ${OG_THEME.rule}`
                    }}>
                    {props.mvp && (
                        <Banner
                            tone="yellow"
                            label={props.mvp.label}
                            names={[props.mvp.name]}
                            grow={!props.firstClear}
                        />
                    )}
                    {props.firstClear && (
                        <Banner
                            tone="green"
                            label={props.firstClear.label}
                            names={props.firstClear.names}
                            grow
                        />
                    )}
                </div>
            )}
        </div>
    </div>
)
