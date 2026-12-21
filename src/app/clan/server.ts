import { getClanBannerSource } from "bungie-net-core/endpoints/Destiny2"
import { getGroup } from "bungie-net-core/endpoints/GroupV2"
import { BungiePlatformError } from "~/models/BungieAPIError"
import ServerBungieClient from "~/services/bungie/ServerBungieClient"
import { reactRequestDedupe } from "~/util/react-cache"

export type PageProps = {
    params: Promise<{
        groupId: string
    }>
}

const clanClient = new ServerBungieClient({
    next: { revalidate: 3600 }, // 1 hour
    timeout: 6000
})

export const getClan = reactRequestDedupe(async (groupId: string) =>
    getGroup(clanClient, { groupId })
        .then(res => {
            if (res.Response.detail.groupType != 1 || res.Response.detail.groupId === "4982805") {
                throw new BungiePlatformError(res, 200, `/GroupV2/GetGroup/${groupId}`)
            }
            return res.Response
        })
        .catch(() => null)
)

const bannerClient = new ServerBungieClient({
    next: { revalidate: false }, // never revalidate
    timeout: 4000
})

export const getClanBannerDefinitions = reactRequestDedupe(() =>
    getClanBannerSource(bannerClient).then(res => res.Response)
)
