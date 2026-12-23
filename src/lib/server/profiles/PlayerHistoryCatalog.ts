import { TRPCError } from "@trpc/server"
import { saferFetch } from "~/lib/server/saferFetch"
import { getRaidHubApi } from "~/services/raidhub/common"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

/** Reads a player's whole activity history from the RaidHub API, following its date cursors. */
export class PlayerHistoryCatalog {
    /** A guard against a cursor that never ends; 2000 activities a page covers any real history many times over. */
    static readonly MAX_PAGES = 50

    constructor(private readonly fetchFn: typeof fetch = saferFetch) {}

    async all(membershipId: string, bearerToken?: string): Promise<RaidHubInstanceForPlayer[]> {
        const activities: RaidHubInstanceForPlayer[] = []
        let cursor: string | undefined
        try {
            for (let page = 0; page < PlayerHistoryCatalog.MAX_PAGES; page++) {
                const res = await getRaidHubApi(
                    "/player/{membershipId}/history",
                    { membershipId },
                    { cursor, count: cursor ? 2000 : 250 },
                    {
                        cache: "no-store",
                        headers: bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}
                    },
                    this.fetchFn
                ).then(r => r.response)
                activities.push(...res.activities)
                if (!res.nextCursor) return activities
                cursor = res.nextCursor
            }
        } catch (cause) {
            if (cause instanceof RaidHubError && cause.errorCode === "PlayerNotFoundError") {
                return []
            }
            throw new TRPCError({
                code: "INTERNAL_SERVER_ERROR",
                message: "RaidHub could not read this player's clears. Try again shortly.",
                cause
            })
        }

        throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "This player's history is too long for RaidHub to read in one go."
        })
    }
}
