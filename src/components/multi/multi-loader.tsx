"use client"

import PGCR from "~/components/pgcr/pgcr-view"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { mergeRaidHubInstances } from "~/lib/multi/merge-instances"
import multi from "~/messages/en/multi.json"
import { useRaidHubInstanceList } from "~/services/raidhub/useRaidHubInstance"

export const MultiLoader = ({ multiId, instances }: { multiId: string; instances: string[] }) => {
    const { t } = useTranslations("multi", multi)
    const queries = useRaidHubInstanceList(instances)

    const isLoading = queries.some(q => q.isLoading)

    if (isLoading) {
        const progress = 1 - queries.filter(q => q.isLoading).length / queries.length
        return (
            <div className="flex w-full flex-col justify-center gap-1">
                <span className="text-foreground mb-2 text-lg font-semibold">
                    {t("loading", { percent: Math.round(progress * 100) })}
                </span>
                <div className="bg-raise relative h-2 w-full">
                    <div
                        className="bg-foreground absolute top-0 left-0 h-2"
                        style={{ width: `${progress * 100}%` }}
                    />
                </div>
            </div>
        )
    }

    const loaded = queries.map(q => q.data).filter((d): d is NonNullable<typeof d> => !!d)
    if (loaded.length === 0) {
        return <p className="text-muted-foreground text-sm">{t("loadFailed")}</p>
    }

    const mergedMulti = loaded.length > 1
    const { merged, timeline } = mergedMulti
        ? mergeRaidHubInstances(loaded, multiId)
        : { merged: loaded[0], timeline: undefined }

    return (
        <PGCR
            data={merged}
            sortScoreOptions={mergedMulti ? { capTPS: false } : undefined}
            multiTimeline={mergedMulti ? timeline : undefined}
            allowsReporting={!mergedMulti}
        />
    )
}
