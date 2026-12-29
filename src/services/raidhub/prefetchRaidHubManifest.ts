import { PHASE_PRODUCTION_BUILD } from "next/constants"
import { DynamicServerError } from "next/dist/client/components/hooks-server-context"
import { reactRequestDedupe } from "~/lib/react-cache"
import { pageReadFetch } from "~/lib/server/saferFetch"
import { getRaidHubApi } from "./common"
import { type RaidHubManifestResponse } from "./types"

// During `next build` an unreachable API must skip prerendering the page, which then renders
// on demand, instead of failing the build. At runtime the original error surfaces.
export const prefetchManifest = reactRequestDedupe(async (): Promise<RaidHubManifestResponse> => {
    try {
        return await getRaidHubApi(
            "/manifest",
            null,
            null,
            {
                next: { revalidate: 86400, tags: ["manifest"] }
            },
            pageReadFetch
        ).then(res => res.response)
    } catch (err) {
        if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
            throw new DynamicServerError("RaidHub manifest is unreachable during build")
        }
        throw err
    }
})
