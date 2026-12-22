import { PageWrapper } from "~/components/PageWrapper"
import { Buckets } from "~/components/home/HomeBuckets"
import { HomeLogo } from "~/components/home/HomeLogo"
import { HomeQuickLinks } from "~/components/home/HomeQuickLinks"
import { HomeRecentlyVisited } from "~/components/home/HomeRecentlyVisited"
import { HomeSearchButton } from "~/components/home/HomeSearchButton"
import { baseMetadata } from "~/lib/metadata"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"

export const revalidate = 180 // static revalidation (5 minutes in seconds)

export async function generateMetadata() {
    const manifest = await prefetchManifest()

    return {
        keywords: [
            ...baseMetadata.keywords,
            ...Object.values(manifest.activityDefinitions)
                .map(def => def.name)
                .reverse()
        ].filter(Boolean)
    }
}
export default async function Page() {
    return (
        <PageWrapper className="max-w-[120rem]">
            <div className="mb-8 flex flex-col items-center gap-5 pt-2">
                <h1>
                    <HomeLogo />
                </h1>
                <HomeSearchButton />
                <HomeRecentlyVisited />
            </div>
            <HomeQuickLinks />
            <section aria-labelledby="home-raids" className="border-line border-t pt-5">
                <h2
                    id="home-raids"
                    className="text-subtle mb-4 text-xs font-semibold tracking-wider uppercase">
                    Raids
                </h2>
                <Buckets />
            </section>
        </PageWrapper>
    )
}
