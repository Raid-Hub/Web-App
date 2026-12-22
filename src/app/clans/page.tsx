import { PageWrapper } from "~/components/PageWrapper"
import { baseMetadata } from "~/lib/metadata"
import { ClanLeaderboards } from "./ClanLeaderboards"

export const metadata = {
    title: "Clan Leaderboards",
    description: "View the top clans in Destiny 2 by a variety of metrics.",
    openGraph: {
        ...baseMetadata.openGraph,
        title: "Clan Leaderboards",
        description: "View the top clans in Destiny 2 by a variety of metrics."
    },
    keywords: [...baseMetadata.keywords, "clan", "rankings"]
}

export default function Page() {
    return (
        <PageWrapper>
            <ClanLeaderboards />
        </PageWrapper>
    )
}
