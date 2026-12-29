"use client"

import { type BungieMembershipType, type GroupV2 } from "bungie-net-core/models"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import clans from "~/messages/en/clans.json"
import { useClansForMember } from "~/services/bungie/hooks"
import { Button } from "~/shad/button"

export const YourClanButton = (props: { onPick: (clan: GroupV2) => void }) => {
    const { data: session } = useSession()
    const profile = session?.user.profiles.find(
        p => p.destinyMembershipId === session.primaryDestinyMembershipId
    )

    return profile ? (
        <MemberClanButton
            membershipId={profile.destinyMembershipId}
            membershipType={profile.destinyMembershipType}
            onPick={props.onPick}
        />
    ) : null
}

const MemberClanButton = ({
    onPick,
    ...member
}: {
    membershipId: string
    membershipType: BungieMembershipType
    onPick: (clan: GroupV2) => void
}) => {
    const { t } = useTranslations("clans", clans)
    const { data: clan } = useClansForMember(member, {
        staleTime: 10 * 60000,
        select: res => res.results[0]?.group ?? null
    })

    return clan ? (
        <Button variant="outline" onClick={() => onPick(clan)}>
            {t("search.yourClan")}
        </Button>
    ) : null
}
