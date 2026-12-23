import { TRPCError } from "@trpc/server"
import { saferFetch } from "~/lib/server/saferFetch"
import { getRaidHubApi } from "~/services/raidhub/common"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"

/** Looks an instance up in the RaidHub API, which lists the players on it along with its player count, flawless, fresh, completed and blacklisted state. */
export class RaidInstanceCatalog {
    constructor(private readonly fetchFn: typeof fetch = saferFetch) {}

    async find(instanceId: string): Promise<RaidHubInstanceExtended | null> {
        try {
            const res = await getRaidHubApi(
                "/instance/{instanceId}",
                { instanceId },
                null,
                { cache: "no-store" },
                this.fetchFn
            )
            return res.response
        } catch (cause) {
            if (cause instanceof RaidHubError && cause.errorCode === "InstanceNotFoundError") {
                return null
            }
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "RaidHub could not confirm this instance. Try again shortly.",
                cause
            })
        }
    }
}
