import { TRPCError } from "@trpc/server"
import { saferFetch } from "~/lib/server/saferFetch"
import { getRaidHubApi } from "~/services/raidhub/common"

/** Answers whether an activity id is in the RaidHub manifest. */
export class RaidCatalog {
    constructor(private readonly fetchFn: typeof fetch = saferFetch) {}

    async assertExists(raidId: number) {
        const manifest = await getRaidHubApi(
            "/manifest",
            null,
            null,
            { next: { revalidate: 86400, tags: ["manifest"] } },
            this.fetchFn
        ).then(
            res => res.response,
            (cause: unknown) => {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "RaidHub could not confirm this raid. Try again shortly.",
                    cause
                })
            }
        )

        if (!(raidId in manifest.activityDefinitions)) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "That raid does not exist." })
        }
    }
}
