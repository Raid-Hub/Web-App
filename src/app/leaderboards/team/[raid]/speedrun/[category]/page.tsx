import { type Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"
import { Leaderboard } from "~/app/leaderboards/Leaderboard"
import { baseMetadata } from "~/lib/metadata"
import {
    isSpeedrunCategoryServed,
    resolveLegacySpeedrunRedirect
} from "~/lib/speedrun/speedrun-com-board"
import { SpeedrunVariables, type RTABoardCategory } from "~/lib/speedrun/speedrun-com-mappings"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"
import { tryGetRaidDefinition } from "../../../../util"
import { SpeedrunComBanner } from "./SpeedrunComBanner"
import { SpeedrunComControls } from "./SpeedrunComControls"
import { SpeedrunEntries } from "./SpeedrunEntries"

export const dynamicParams = true
export const revalidate = 900
export const dynamic = "force-static"
export const fetchCache = "default-no-store"

type DynamicParams = {
    params: Promise<{
        raid: string
        category: RTABoardCategory | "all"
    }>
    searchParams: Promise<Record<string, string | undefined>>
}

export async function generateStaticParams() {
    const manifest = await prefetchManifest().catch(() => null)
    if (!manifest) return []

    return Object.values(manifest.activityDefinitions)
        .filter(d => d.isRaid && SpeedrunVariables[d.path])
        .flatMap(({ path }) => {
            const values = SpeedrunVariables[path]?.variable?.values
            const categories = values
                ? (Object.keys(values) as RTABoardCategory[])
                : ["all" as const]
            return categories
                .filter(
                    category =>
                        isSpeedrunCategoryServed(path, category) &&
                        !resolveLegacySpeedrunRedirect(path, category)
                )
                .map(category => ({ raid: path, category }))
        })
}

export async function generateMetadata(props: DynamicParams): Promise<Metadata> {
    const params = await props.params
    const manifest = await prefetchManifest()
    const definition = tryGetRaidDefinition(params.raid, manifest)
    if (!definition) {
        return {}
    }

    const categoryId = SpeedrunVariables[definition.path]?.categoryId
    if (!categoryId || !isSpeedrunCategoryServed(definition.path, params.category)) {
        return {}
    }

    const displayName =
        params.category !== "all"
            ? (SpeedrunVariables[definition.path]?.variable?.values[params.category]?.displayName ??
              null)
            : null

    const title = [definition.name, displayName, "Speedrun Leaderboards"].filter(Boolean).join(" ")
    const description = `View the fastest ${[displayName, definition.name]
        .filter(Boolean)
        .join(" ")} speedruns`

    return {
        title: title,
        description: description,
        keywords: [
            definition.name,
            displayName,
            "speedrun",
            "world record",
            "rankings",
            ...baseMetadata.keywords
        ].filter(Boolean) as string[],
        openGraph: {
            ...baseMetadata.openGraph,
            title: title,
            description: description
        }
    }
}

export default async function Page(props: DynamicParams) {
    const params = await props.params
    const manifest = await prefetchManifest()

    const raid = tryGetRaidDefinition(params.raid, manifest)
    if (!raid) {
        notFound()
    }
    const category = params.category === "all" ? undefined : params.category

    const legacyRedirect = resolveLegacySpeedrunRedirect(raid.path, params.category)
    if (legacyRedirect) {
        permanentRedirect(legacyRedirect)
    }

    if (!isSpeedrunCategoryServed(raid.path, params.category)) {
        notFound()
    }

    return (
        <Leaderboard
            pageProps={{
                entriesPerPage: 50,
                layout: "team",
                queryKey: ["speedrun.com", "leaderboard", params.raid, params.category]
            }}
            external
            hasPages={false}
            hasSearch={false}
            heading={actions => (
                <SpeedrunComBanner
                    raidPath={raid.path}
                    raidId={raid.id}
                    category={category}
                    actions={actions}
                />
            )}
            extraControls={
                <SpeedrunComControls raidPath={raid.path} raidId={raid.id} category={category} />
            }
            entries={
                <SpeedrunEntries
                    raidPath={raid.path}
                    category={category}
                    queryKey={["speedrun.com", "leaderboard", params.raid, params.category]}
                />
            }
        />
    )
}
