import { getLinkedProfiles } from "bungie-net-core/endpoints/Destiny2"
import { updateDestinyProfiles as syncDestinyProfiles } from "~/lib/server/auth/updateDestinyProfiles"
import ServerBungieClient from "~/services/bungie/ServerBungieClient"
import { protectedProcedure } from "../.."

export const updateDestinyProfiles = protectedProcedure.mutation(async ({ ctx }) => {
    const linked = await getLinkedProfiles(new ServerBungieClient({ timeout: 10000 }), {
        membershipType: 254,
        membershipId: ctx.session.user.id
    })

    return await syncDestinyProfiles(linked.Response)
})
