"use client"

import { useQuery } from "@tanstack/react-query"
import Image from "next/image"
import Link from "next/link"
import { usePageProps } from "~/components/PageWrapper"
import { useSession } from "~/hooks/app/useSession"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { secondsToYDHMS } from "~/lib/presentation/formatting"
import { type ProfileProps } from "~/lib/profile/types"
import { type RaidHubError } from "~/services/raidhub/RaidHubError"
import { getRaidHubApi } from "~/services/raidhub/common"
import { type RaidHubErrorCode, type RaidHubTeammatesResponse } from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"
import { Card } from "~/shad/card"

export const Teammates = () => {
    const session = useSession()
    const { destinyMembershipId } = usePageProps<ProfileProps>()

    const teammates = useQuery<RaidHubTeammatesResponse, RaidHubError>({
        queryKey: ["raidhub", "player", destinyMembershipId, "teammates"] as const,
        queryFn: () =>
            getRaidHubApi(
                "/player/{membershipId}/teammates",
                {
                    membershipId: destinyMembershipId
                },
                null,
                {
                    headers: session.data?.raidHubAccessToken?.value
                        ? {
                              Authorization: `Bearer ${session.data.raidHubAccessToken.value}`
                          }
                        : {}
                }
            ).then(res => res.response),
        staleTime: Infinity
    })

    if (teammates.isLoading) {
        return (
            <div className="relative">Loading Teammates... This might take a couple of seconds</div>
        )
    }

    if (teammates.isError) {
        return (
            <div className="relative w-full">
                <Alert variant="error" className="p-4">
                    <p>
                        Error loading Teammates: <code>{teammates.error.errorCode}</code>
                    </p>
                    <p>{getErrorMessage(teammates.error.errorCode)}</p>
                </Alert>
            </div>
        )
    }

    return (
        <div className="relative w-full">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(250px,100%),1fr))] gap-6 max-md:grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))]">
                {teammates.data.map((teammate, idx) => (
                    <Card key={teammate.playerInfo.membershipId} className="relative">
                        <div className="text-fg-secondary absolute top-[5px] left-[5px]">
                            {idx + 1}
                        </div>
                        <div className="flex flex-col items-center justify-center gap-1">
                            <Link
                                href={`/profile/${teammate.playerInfo.membershipId}?tab=classic`}
                                style={{ color: "unset" }}>
                                <div className="flex items-center justify-start gap-4 p-4">
                                    <Image
                                        src={bungieProfileIconUrl(teammate.playerInfo.iconPath)}
                                        alt={getBungieDisplayName(teammate.playerInfo)}
                                        unoptimized
                                        width={48}
                                        height={48}
                                    />
                                    <div>{getBungieDisplayName(teammate.playerInfo)}</div>
                                </div>
                            </Link>
                            <div className="flex min-w-full items-center justify-around gap-2 px-6 py-2 text-[0.75rem]">
                                <div>
                                    <div>
                                        <b>Clears</b>
                                    </div>
                                    <div>{teammate.clears}</div>
                                </div>
                                <div>
                                    <div>
                                        <b>Instances</b>
                                    </div>
                                    <div>{teammate.instanceCount}</div>
                                </div>
                                <div>
                                    <div>
                                        <b>Duration</b>
                                    </div>
                                    <div>
                                        {secondsToYDHMS(teammate.estimatedTimePlayedSeconds, 3)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    )
}

const getErrorMessage = (errorCode: RaidHubErrorCode) => {
    switch (errorCode) {
        case "PlayerPrivateProfileError":
            return "The owner of this profile has chosen to keep their activity history private. No Peeking!"
        case "PlayerNotFoundError":
            return "This profile does not exist in RaidHub's database."
        default:
            return "An error occurred"
    }
}
