import { PageWrapper } from "~/components/PageWrapper"
import { Buckets } from "~/components/home/HomeBuckets"
import { HomeLogo } from "~/components/home/HomeLogo"
import { HomeQuickLinks } from "~/components/home/HomeQuickLinks"
import { HomeSearchButton } from "~/components/home/HomeSearchButton"
import { baseMetadata } from "~/lib/metadata"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"
import { PageHeader } from "~/shad/page-header"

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
            <PageHeader
                label="Destiny 2 raid leaderboards"
                title={<HomeLogo />}
                actions={<HomeSearchButton />}
            />
            <section className="mb-8">
                <h2 className="text-subtle mb-3 text-xs font-semibold tracking-wider uppercase">
                    Quick links
                </h2>
                <HomeQuickLinks />
            </section>
            <section>
                <h2 className="text-subtle mb-3 text-xs font-semibold tracking-wider uppercase">
                    Raids
                </h2>
                <Buckets />
            </section>
        </PageWrapper>
    )
}
