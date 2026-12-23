import { SpeedrunComError } from "~/services/speedrun-com/SpeedrunComError"
import { Alert } from "~/shad/alert"

export const SpeedrunComErrorState = (props: { error: Error; boardUrl: string }) => {
    const speedrunError = props.error instanceof SpeedrunComError ? props.error : null

    return (
        <Alert variant="error" className="mx-auto max-w-xl p-4 text-sm">
            <p className="font-semibold">Could not load this Speedrun.com board.</p>
            {speedrunError ? (
                <p className="mt-2">
                    Status {speedrunError.status}
                    {speedrunError.statusText ? ` ${speedrunError.statusText}` : ""}:{" "}
                    {speedrunError.speedrunMessage}
                </p>
            ) : (
                <p className="mt-2">{props.error.message}</p>
            )}
            <p className="mt-2">
                <a
                    className="text-raidhub"
                    href={speedrunError?.boardUrl ?? props.boardUrl}
                    target="_blank"
                    rel="noreferrer">
                    Open this board on speedrun.com
                </a>
            </p>
        </Alert>
    )
}
