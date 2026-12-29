import Image from "next/image"
import { ClanBannerSvg } from "~/components/clan/ClanBannerSvg"
import { type VisitedKind, type VisitedVisual } from "~/lib/storage/recentlyVisited"
import { VisitedKindIcon } from "./VisitedKindIcon"

export const VisitedEntryIcon = ({
    kind,
    path,
    visual
}: {
    kind: VisitedKind
    path: string
    visual: VisitedVisual | undefined
}) => {
    if (visual?.type === "icon") {
        return (
            <Image
                src={visual.url}
                alt=""
                width={48}
                height={48}
                unoptimized
                className="size-6 shrink-0 object-cover"
            />
        )
    }

    if (visual?.type === "clanBanner" && visual.banner) {
        return (
            <span className="flex h-7 w-6 shrink-0 justify-center overflow-hidden">
                <ClanBannerSvg id={`recent-${path}`} bannerData={visual.banner} sx={1.4} />
            </span>
        )
    }

    return (
        <span className="flex size-6 shrink-0 items-center justify-center">
            <VisitedKindIcon kind={kind} />
        </span>
    )
}
