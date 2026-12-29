import { useQuery } from "@tanstack/react-query"
import { getClanBannerSource } from "bungie-net-core/endpoints/Destiny2"
import { type ClanBanner } from "bungie-net-core/models"
import { useBungieClient } from "~/components/providers/session/BungieClientProvider"
import { resolveClanBanner } from "~/lib/destiny/ClanBanner"

export const useClanBanner = (banner: ClanBanner) => {
    const bungieClient = useBungieClient()
    const { data } = useQuery({
        queryKey: ["bungie", "clanBannerDefinitions"] as const,
        queryFn: () => getClanBannerSource(bungieClient).then(res => res.Response),
        staleTime: Infinity,
        cacheTime: Infinity
    })

    return resolveClanBanner(banner, data)
}
