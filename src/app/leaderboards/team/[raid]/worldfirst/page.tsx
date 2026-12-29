import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { LeaderboardSSR } from "~/app/leaderboards/LeaderboardSSR"
import { baseMetadata } from "~/lib/metadata"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"
import { type PathParamsForLeaderboardURL } from "~/services/raidhub/types"
import { Leaderboard } from "../../../Leaderboard"
import { LeaderboardHeading } from "../../../LeaderboardHeading"
import { tryGetRaidDefinition } from "../../../util"

export const dynamicParams = true
export const revalidate = 900
export const dynamic = "force-static"
export const fetchCache = "default-no-store"

type DynamicParams = {
    params: Promise<PathParamsForLeaderboardURL<"/leaderboard/team/contest/{raid}">>
    searchParams: Promise<Record<string, string | undefined>>
}

export async function generateMetadata(props: DynamicParams): Promise<Metadata> {
    const params = await props.params
    const manifest = await prefetchManifest()
    const definition = tryGetRaidDefinition(params.raid, manifest)
    if (!definition) {
        return {}
    }

    const title = `${definition.name} World First Leaderboard`
    const description = `View the World First completions for ${definition.name}`
    return {
        title: title,
        description: description,
        keywords: [
            definition.name,
            "world first",
            "race",
            "placements",
            "rankings",
            ...baseMetadata.keywords
        ],
        openGraph: {
            ...baseMetadata.openGraph,
            title: title,
            description: description
        }
    }
}

export default async function Page(props: DynamicParams) {
    const searchParams = await props.searchParams
    const params = await props.params
    const manifest = await prefetchManifest()
    const definition = tryGetRaidDefinition(params.raid, manifest)
    if (!definition) {
        notFound()
    }

    return (
        <Leaderboard
            heading={actions => (
                <LeaderboardHeading
                    kind="worldFirst"
                    raidName={definition.name}
                    mode={
                        manifest.resprisedRaidIds.includes(definition.id)
                            ? "challenge"
                            : manifest.contestRaidIds.includes(definition.id)
                              ? "contest"
                              : "normal"
                    }
                    actions={actions}
                />
            )}
            hasPages
            hasSearch
            external={false}
            pageProps={{
                layout: "team",
                queryKey: ["raidhub", "leaderboard", "worldfirst", params.raid],
                entriesPerPage: 50,
                apiUrl: "/leaderboard/team/contest/{raid}",
                params
            }}
            entries={
                <LeaderboardSSR
                    page={searchParams.page ?? "1"}
                    entriesPerPage={50}
                    apiUrl="/leaderboard/team/contest/{raid}"
                    params={params}
                />
            }
        />
    )
}
