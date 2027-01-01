import { type RaidHubLeaderboardClanResponse } from "~/services/raidhub/types"

type ClanLeaderboardPage = Pick<RaidHubLeaderboardClanResponse, "page" | "entries">

/** Accepts the paged response and the older bare array, which has no page of its own */
export const parseClanLeaderboard = (
    response: unknown,
    requestedPage: number
): ClanLeaderboardPage & { paged: boolean } => {
    if (Array.isArray(response)) {
        return {
            page: requestedPage,
            entries: response as RaidHubLeaderboardClanResponse["entries"],
            paged: false
        }
    }
    if (
        typeof response === "object" &&
        response !== null &&
        "entries" in response &&
        Array.isArray(response.entries)
    ) {
        const { page, entries } = response as RaidHubLeaderboardClanResponse
        return { page: typeof page === "number" ? page : requestedPage, entries, paged: true }
    }
    throw new TypeError(
        `Unexpected clan leaderboard response: ${response === null ? "null" : typeof response}`
    )
}
