import { PageWrapper } from "~/components/PageWrapper"
import { Buckets } from "~/components/home/HomeBuckets"
import { HomeHero } from "~/components/home/HomeHero"
import { HomeQuickLinks } from "~/components/home/HomeQuickLinks"
import { HomeRaidsHeading } from "~/components/home/HomeRaidsHeading"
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
        <>
            <HomeHero />
            <PageWrapper className="relative mt-10 max-w-[120rem]">
                <HomeQuickLinks />
                <section aria-labelledby="home-raids" className="mt-10">
                    <HomeRaidsHeading />
                    <Buckets />
                </section>
            </PageWrapper>
        </>
    )
}
