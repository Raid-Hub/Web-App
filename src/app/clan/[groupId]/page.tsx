import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { ClanComponent } from "~/components/clan/Clan"
import { PageWrapper } from "~/components/PageWrapper"
import { fixClanName } from "~/lib/destiny/fixClanName"
import { isValidClanGroupId } from "~/lib/destiny/routeParams"
import { baseMetadata } from "~/lib/metadata"
import { getClan, getClanBannerDefinitions, type PageProps } from "../server"

export const revalidate = 0

export default async function Page(props: PageProps) {
    const params = await props.params
    if (!isValidClanGroupId(params.groupId)) {
        notFound()
    }

    const clan = await getClan(params.groupId)
    if (!clan) {
        notFound()
    }
    const bannerDefinitions = await getClanBannerDefinitions()

    return (
        <PageWrapper>
            <ClanComponent
                clan={clan}
                groupId={params.groupId}
                bannerDefinitions={bannerDefinitions}
            />
        </PageWrapper>
    )
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
    const params = await props.params
    if (!isValidClanGroupId(params.groupId)) {
        notFound()
    }

    const clan = await getClan(params.groupId)

    if (!clan) {
        notFound()
    }

    const clanName = fixClanName(clan.detail.name)

    const inheritedOpengraph = structuredClone(baseMetadata.openGraph)
    // Remove images from inherited metadata, otherwise it overrides the image generated
    // by the dynamic image generator
    delete inheritedOpengraph.images

    return {
        title: clanName,
        description: clan.detail.motto,
        keywords: [...baseMetadata.keywords, "clan", clanName],
        openGraph: {
            ...inheritedOpengraph,
            title: clanName,
            description: clan.detail.motto
        }
    }
}
