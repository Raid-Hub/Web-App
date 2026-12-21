import type { Metadata } from "next"
import { Suspense } from "react"

import { PageWrapper } from "~/components/PageWrapper"
import { MultiLoader } from "~/components/multi/multi-loader"
import { baseMetadata } from "~/lib/metadata"
import { trpcServer } from "~/lib/server/trpc/rpc"
import { reactRequestDedupe } from "~/util/react-cache"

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
            <div className="bg-background/50 border-border/50 space-y-2 border p-2">
                <h2 className="text-lg">PGCR Multi-View</h2>
                <h1 className="text-2xl font-bold">{multi.name}</h1>
            </div>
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
