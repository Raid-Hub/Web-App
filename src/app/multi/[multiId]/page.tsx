import type { Metadata } from "next"
import { Suspense } from "react"

import { PageWrapper } from "~/components/PageWrapper"
import { MultiHeaderLabel } from "~/components/multi/multi-header-label"
import { MultiLoader } from "~/components/multi/multi-loader"
import { baseMetadata } from "~/lib/metadata"
import { reactRequestDedupe } from "~/lib/react-cache"
import { trpcServer } from "~/lib/server/trpc/rpc"
import { PageHeader } from "~/shad/page-header"

export const revalidate = 0

const prefetchMultiPGCR = reactRequestDedupe(async (multiId: string) => {
    return await trpcServer.multi.get.query({ id: multiId })
})

interface PageProps {
    params: Promise<{
        multiId: string
    }>
}

export default async function Page(props: PageProps) {
    const params = await props.params
    const multi = await prefetchMultiPGCR(params.multiId)

    return (
        <PageWrapper>
            <PageHeader label={<MultiHeaderLabel />} title={multi.name} />
            <Suspense>
                <MultiLoader
                    multiId={params.multiId}
                    instances={multi.instances.map(instance => instance.instanceId)}
                />
            </Suspense>
        </PageWrapper>
    )
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
    const params = await props.params
    const multi = await prefetchMultiPGCR(params.multiId)

    return {
        title: multi.name,
        keywords: [...baseMetadata.keywords, "pgcr", "multi"],
        openGraph: {
            ...baseMetadata.openGraph,
            title: multi.name
        },
        robots: {
            follow: true,
            index: false
        }
    }
}
