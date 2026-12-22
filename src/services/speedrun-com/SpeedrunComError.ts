export class SpeedrunComError extends Error {
    readonly status: number
    readonly statusText: string
    readonly speedrunMessage: string
    readonly boardUrl: string

    constructor(params: {
        status: number
        statusText: string
        speedrunMessage: string
        boardUrl: string
    }) {
        super(
            `Speedrun.com request failed (${params.status} ${params.statusText}): ${params.speedrunMessage}`
        )
        this.name = "SpeedrunComError"
        this.status = params.status
        this.statusText = params.statusText
        this.speedrunMessage = params.speedrunMessage
        this.boardUrl = params.boardUrl
    }
}

export const readSpeedrunComErrorMessage = async (response: Response) => {
    const fallback = response.statusText || "Unknown Speedrun.com error"
    try {
        const body = (await response.clone().json()) as { message?: unknown }
        return typeof body.message === "string" && body.message.length > 0 ? body.message : fallback
    } catch {
        return fallback
    }
}
