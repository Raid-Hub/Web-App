import { type Metadata } from "next"
import { PageWrapper } from "~/components/PageWrapper"
import { baseMetadata } from "~/lib/metadata"
import { PlayerSearch } from "./PlayerSearch"
import { SearchHeading } from "./SearchHeading"

export const dynamic = "force-static"

const title = "RaidHub Search"
const description =
    "Search any Destiny 2 player by Bungie name on RaidHub to see their clears, speedruns, flawless runs and leaderboard ranks."

export const metadata: Metadata = {
    title: { absolute: title },
    description,
    alternates: { canonical: "/search" },
    openGraph: {
        ...baseMetadata.openGraph,
        title,
        description
    },
    keywords: [...baseMetadata.keywords, "raidhub search", "destiny 2 player search"]
}

export default function Page() {
    return (
        <PageWrapper className="flex flex-col items-center gap-8 pt-6 sm:pt-16">
            <SearchHeading />
            <PlayerSearch />
        </PageWrapper>
    )
}
