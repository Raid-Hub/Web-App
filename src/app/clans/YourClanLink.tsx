"use client"

import { type BungieMembershipType } from "bungie-net-core/models"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import clans from "~/messages/en/clans.json"
import { useClansForMember } from "~/services/bungie/hooks"
import { Button } from "~/shad/button"

export const YourClanLink = () => {
    const { data: session } = useSession()
    const profile = session?.user.profiles.find(
        p => p.destinyMembershipId === session.primaryDestinyMembershipId
    )

    return profile ? (
        <MemberClanLink
            membershipId={profile.destinyMembershipId}
            membershipType={profile.destinyMembershipType}
        />
    ) : null
}

const MemberClanLink = (member: { membershipId: string; membershipType: BungieMembershipType }) => {
    const { t } = useTranslations("clans", clans)
    const { data: clan } = useClansForMember(member, {
        staleTime: 10 * 60000,
        select: res => res.results[0]?.group ?? null
    })

    return clan ? (
        <Button variant="outline" asChild>
            <Link href={`/clan/${clan.groupId}`}>{t("search.yourClan")}</Link>
        </Button>
    ) : null
}
