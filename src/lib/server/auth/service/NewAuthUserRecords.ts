import { getLinkedProfiles } from "bungie-net-core/endpoints/Destiny2"
import { type DestinyLinkedProfilesResponse } from "bungie-net-core/models"
import { updateDestinyProfiles } from "~/lib/server/auth/updateDestinyProfiles"
import { prisma } from "~/lib/server/prisma"
import ServerBungieClient from "~/services/bungie/ServerBungieClient"

/** Keeps the website's own rows for a person who signed in through the auth service. */
export class NewAuthUserRecords {
    /**
     * The user row is written before Bungie is asked for anything, because account pages require it.
     * A name or picture the person already has is never overwritten.
     */
    async sync(bungieMembershipId: string) {
        const stored = await prisma.user.upsert({
            where: { id: bungieMembershipId },
            create: { id: bungieMembershipId },
            update: {},
            select: { name: true }
        })

        const linked: DestinyLinkedProfilesResponse = await getLinkedProfiles(
            new ServerBungieClient({ timeout: 10000 }),
            { membershipType: 254, membershipId: bungieMembershipId }
        ).then(res => res.Response)

        if (stored.name === null) {
            const { displayName, iconPath } = linked.bnetMembership
            await prisma.user.update({
                where: { id: bungieMembershipId },
                data: {
                    name: displayName,
                    image: new URL(iconPath, "https://www.bungie.net").toString()
                }
            })
        }

        await updateDestinyProfiles(linked)
    }
}
