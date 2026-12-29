import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PageWrapper } from "~/components/PageWrapper"
import { BackButton } from "~/components/navigation/BackButton"
import { VisitedVisualRecorder } from "~/components/navigation/VisitedVisualRecorder"
import PGCR from "~/components/pgcr/pgcr-view"
import { isValidInstanceId } from "~/lib/destiny/routeParams"
import { baseMetadata } from "~/lib/metadata"
import { teamPlayers } from "~/lib/pgcr/roster"
import {
    assertValidPath,
    getMetaData,
    prefetchActivity,
    tryPrefetchActivity
} from "~/lib/pgcr/server"
import { type PGCRPageProps } from "~/lib/pgcr/types"

export const revalidate = 0

export default async function Page(props: PGCRPageProps) {
    const params = await props.params
    assertValidPath(params.instanceId)
    const activity = await prefetchActivity(params.instanceId)
    return (
        <PageWrapper>
            <VisitedVisualRecorder
                visual={{
                    type: "activity",
                    completed: activity.completed,
                    playerCount: activity.playerCount,
                    dateCompleted: activity.dateCompleted
                }}
                activityInstanceId={activity.instanceId}
            />
            <BackButton className="mx-auto mb-3 w-full max-w-274" />
            <PGCR data={activity} />
        </PageWrapper>
    )
}

export async function generateMetadata(props: PGCRPageProps): Promise<Metadata> {
    const params = await props.params
    if (!isValidInstanceId(params.instanceId)) {
        notFound()
    }

    const activity = await tryPrefetchActivity(params.instanceId)

    if (!activity) {
        notFound()
    }

    const { idTitle, ogTitle, description } = getMetaData(activity)

    const inheritedOpengraph = structuredClone(baseMetadata.openGraph)
    // Remove images from inherited metadata, otherwise it overrides the image generated
    // by the dynamic image generator
    delete inheritedOpengraph.images

    return {
        title: idTitle,
        description: description,
        keywords: [
            ...baseMetadata.keywords,
            "pgcr",
            "activity",
            activity.completed ? "clear" : "attempt",
            activity.leaderboardRank ? `#${activity.leaderboardRank}` : null,
            activity.metadata.activityName,
            activity.metadata.versionName,
            ...teamPlayers(activity.players)
                .slice(0, 6)
                .map(p => p.playerInfo.bungieGlobalDisplayName ?? p.playerInfo.displayName),
            "dot",
            "placement"
        ].filter(Boolean) as string[],
        openGraph: {
            ...inheritedOpengraph,
            title: ogTitle,
            description: description
        },
        twitter: {
            ...baseMetadata.twitter,
            card: "summary_large_image"
        },
        robots: {
            follow: true,
            // Only index lowmans, flawlesses, and placements
            index:
                !!activity.leaderboardRank ||
                !!activity.flawless ||
                (activity.completed && activity.playerCount <= 3)
        }
    }
}
