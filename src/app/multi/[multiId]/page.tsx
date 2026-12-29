import { TRPCClientError } from "@trpc/client"
import { TRPCError } from "@trpc/server"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { PageWrapper } from "~/components/PageWrapper"
import { MultiHeaderLabel } from "~/components/multi/multi-header-label"
import { MultiLoader } from "~/components/multi/multi-loader"
import { BackButton } from "~/components/navigation/BackButton"
import { baseMetadata } from "~/lib/metadata"
import { reactRequestDedupe } from "~/lib/react-cache"
import { trpcServer } from "~/lib/server/trpc/rpc"
import { PageHeader } from "~/shad/page-header"

export const revalidate = 0

const prefetchMultiPGCR = reactRequestDedupe(async (multiId: string) => {
    return await trpcServer.multi.get.query({ id: multiId }).catch((error: unknown) => {
        // The in-process link wraps the procedure's TRPCError as the client error's cause.
        if (
            error instanceof TRPCClientError &&
            error.cause instanceof TRPCError &&
            error.cause.code === "NOT_FOUND"
        ) {
            notFound()
        }
        throw error
    })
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
            <BackButton className="mb-3" />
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
