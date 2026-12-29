"use client"

import { useQuery } from "@tanstack/react-query"
import Image from "next/image"
import Link from "~/components/Link"
import { usePageProps } from "~/components/PageWrapper"
import { useProfileErrorMessage } from "~/components/profile/ProfileError"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { secondsToYDHMS } from "~/lib/presentation/formatting"
import { type ProfileProps } from "~/lib/profile/types"
import profileTeammates from "~/messages/en/profile-teammates.json"
import { type RaidHubError } from "~/services/raidhub/RaidHubError"
import { getRaidHubApi } from "~/services/raidhub/common"
import { type RaidHubTeammatesResponse } from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"

export const Teammates = () => {
    const formatLocale = useFormatLocale()
    const session = useSession()
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const { t, rich } = useTranslations("profile-teammates", profileTeammates)
    const getErrorMessage = useProfileErrorMessage()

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
        return <div className="relative">{t("loading")}</div>
    }

    if (teammates.isError) {
        return (
            <div className="relative w-full">
                <Alert variant="error" className="flex-col gap-0">
                    <p>{rich("error", { code: <code>{teammates.error.errorCode}</code> })}</p>
                    <p>{getErrorMessage(teammates.error.errorCode)}</p>
                </Alert>
            </div>
        )
    }

    return (
        <div className="relative w-full">
            <Table className="max-sm:[&_td]:px-1.5 max-sm:[&_th]:px-1.5">
                <TableHeader>
                    <TableRow>
                        <TableHead numeric>#</TableHead>
                        <TableHead>{t("player")}</TableHead>
                        <TableHead numeric>{t("clears")}</TableHead>
                        <TableHead numeric>{t("instances")}</TableHead>
                        <TableHead numeric>{t("duration")}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {teammates.data.map((teammate, idx) => (
                        <TableRow key={teammate.playerInfo.membershipId}>
                            <TableCell numeric className="text-subtle w-10 text-sm sm:text-base">
                                {idx + 1}
                            </TableCell>
                            <TableCell className="w-full">
                                <Link
                                    href={`/profile/${teammate.playerInfo.membershipId}?tab=classic`}
                                    className="flex items-center gap-3 text-inherit sm:gap-4">
                                    <Image
                                        src={bungieProfileIconUrl(teammate.playerInfo.iconPath)}
                                        alt={getBungieDisplayName(teammate.playerInfo)}
                                        unoptimized
                                        className="size-8 sm:size-12"
                                        width={48}
                                        height={48}
                                    />
                                    <span className="text-sm sm:text-base">
                                        {getBungieDisplayName(teammate.playerInfo)}
                                    </span>
                                </Link>
                            </TableCell>
                            <TableCell numeric className="text-sm sm:text-base">
                                {teammate.clears}
                            </TableCell>
                            <TableCell numeric className="text-sm sm:text-base">
                                {teammate.instanceCount}
                            </TableCell>
                            <TableCell numeric className="text-sm sm:text-base">
                                {secondsToYDHMS(
                                    teammate.estimatedTimePlayedSeconds,
                                    3,
                                    formatLocale
                                )}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
