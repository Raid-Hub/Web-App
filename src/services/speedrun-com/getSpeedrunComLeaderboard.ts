import {
    buildSpeedrunComPageUrl,
    buildSpeedrunLeaderboardUrl,
    type SpeedrunBoardSelection
} from "~/lib/speedrun/speedrun-com-board"
import { type RTABoardCategory } from "~/lib/speedrun/speedrun-com-mappings"
import type { SpeedrunLeaderboardResponse } from "~/types/speedrun-com"
import { baseUrl } from "./baseUrl"
import { readSpeedrunComErrorMessage, SpeedrunComError } from "./SpeedrunComError"

export async function getSpeedrunComLeaderboard(
    params: {
        raid: string
        category?: RTABoardCategory
        selection?: SpeedrunBoardSelection
    },
    init: Omit<RequestInit, "method"> = {}
) {
    const { url } = buildSpeedrunLeaderboardUrl(
        params.raid,
        params.category,
        params.selection,
        baseUrl
    )

    const res = await fetch(url, {
        method: "GET",
        ...init
    })

    if (res.ok) {
        const { data } = (await res.json()) as SpeedrunLeaderboardResponse
        return data
    }

    throw new SpeedrunComError({
        status: res.status,
        statusText: res.statusText,
        speedrunMessage: await readSpeedrunComErrorMessage(res),
        boardUrl: buildSpeedrunComPageUrl(params.raid, params.category, params.selection).toString()
    })
}
