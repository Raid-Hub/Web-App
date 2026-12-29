"use client"

import { useState } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import Link from "~/components/Link"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { toMediumDateString } from "~/lib/presentation/dates"
import { secondsToHMS } from "~/lib/presentation/formatting"
import {
    type SharedHistory,
    type SharedResultFilter,
    type SharedSort
} from "~/lib/profile/SharedHistory"
import profileTogether from "~/messages/en/profile-together.json"
import { Tag } from "~/models/tag"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Badge } from "~/shad/badge"
import { Button } from "~/shad/button"

const PAGE_SIZE = 20

const RESULTS = ["all", "clears", "lowman", "flawless"] as const
const SORTS = ["newest", "oldest", "fastest"] as const

const SELECT_CLASS =
    "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-8 min-w-0 flex-1 border px-2 text-sm outline-none focus-visible:ring-1 sm:flex-none"

export const TogetherRaidList = ({
    history,
    activityIds
}: {
    history: SharedHistory
    /** The raids the pair has a history in, in the order the cards show them. */
    activityIds: readonly number[]
}) => {
    const { t } = useTranslations("profile-together", profileTogether)
    const { getActivityString } = useRaidHubManifest()
    const [activityId, setActivityId] = useState<number>()
    const [result, setResult] = useState<SharedResultFilter>("all")
    const [sort, setSort] = useState<SharedSort>("newest")
    const [visible, setVisible] = useState(PAGE_SIZE)

    const matches = history.list({ activityId, result, sort })
    const change = (apply: () => void) => {
        apply()
        setVisible(PAGE_SIZE)
    }

    return (
        <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">{t("list.title")}</h2>
                <div className="flex w-full gap-2 sm:w-auto">
                    <select
                        aria-label={t("list.raid")}
                        className={SELECT_CLASS}
                        value={activityId ?? ""}
                        onChange={event =>
                            change(() => setActivityId(Number(event.target.value) || undefined))
                        }>
                        <option value="">{t("list.allRaids")}</option>
                        {activityIds.map(id => (
                            <option key={id} value={id}>
                                {getActivityString(id)}
                            </option>
                        ))}
                    </select>
                    <select
                        aria-label={t("list.filter")}
                        className={SELECT_CLASS}
                        value={result}
                        onChange={event =>
                            change(() => setResult(event.target.value as SharedResultFilter))
                        }>
                        {RESULTS.map(value => (
                            <option key={value} value={value}>
                                {t(`result.${value}`)}
                            </option>
                        ))}
                    </select>
                    <select
                        aria-label={t("list.sort")}
                        className={SELECT_CLASS}
                        value={sort}
                        onChange={event => change(() => setSort(event.target.value as SharedSort))}>
                        {SORTS.map(value => (
                            <option key={value} value={value}>
                                {t(`sort.${value}`)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {matches.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t("list.empty")}</p>
            ) : (
                <ul className="border-rule bg-deep divide-rule divide-y border">
                    {matches.slice(0, visible).map(activity => (
                        <li key={activity.instanceId}>
                            <TogetherRaidRow activity={activity} />
                        </li>
                    ))}
                </ul>
            )}

            {matches.length > visible && (
                <Button
                    variant="outline"
                    className="w-full sm:w-auto sm:self-start"
                    onClick={() => setVisible(count => count + PAGE_SIZE)}>
                    {t("list.loadMore")}
                </Button>
            )}
        </section>
    )
}

const TogetherRaidRow = ({ activity }: { activity: RaidHubInstanceForPlayer }) => {
    const formatLocale = useFormatLocale()
    const { t } = useTranslations("profile-together", profileTogether)
    const { locale } = useLocale()
    const { getActivityString, getVersionString } = useRaidHubManifest()
    const tagLabels = useActivityTagLabels()
    const cleared = activity.player.completed

    const lowman = cleared
        ? activity.playerCount === 1
            ? Tag.SOLO
            : activity.playerCount === 2
              ? Tag.DUO
              : activity.playerCount === 3
                ? Tag.TRIO
                : null
        : null

    return (
        <Link
            href={`/pgcr/${activity.instanceId}`}
            rel="nofollow"
            className="relative isolate flex h-16 items-center gap-3 overflow-hidden px-4">
            <CloudflareActivitySplash
                activityId={activity.activityId}
                versionId={activity.versionId}
                alt=""
                fill
                sizes="(min-width: 768px) 1200px, 100vw"
                className="-z-20 opacity-22"
            />
            <div className="from-deep/90 to-deep/40 absolute inset-0 -z-10 bg-gradient-to-r" />
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">
                    {getActivityString(activity.activityId)}
                </p>
                <p className="text-muted-foreground truncate text-xs tabular-nums">
                    {getVersionString(activity.versionId)} ·{" "}
                    {toMediumDateString(new Date(activity.dateCompleted), locale)}
                </p>
            </div>
            {!cleared && <Badge variant="grey">{t("list.notCleared")}</Badge>}
            {lowman && <Badge variant="orange">{tagLabels.label(lowman)}</Badge>}
            {cleared && activity.flawless && (
                <Badge variant="orange">{tagLabels.label(Tag.FLAWLESS)}</Badge>
            )}
            <span className="text-raidhub w-16 shrink-0 text-right text-sm tabular-nums">
                {secondsToHMS(activity.duration, false, formatLocale)}
            </span>
        </Link>
    )
}
