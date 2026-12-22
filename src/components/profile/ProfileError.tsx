"use client"

import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { type RaidHubErrorCode } from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"

export const ProfileError = ({
    error,
    code = error instanceof RaidHubError ? error.errorCode : undefined
}: {
    error?: unknown
    code?: RaidHubErrorCode
}) =>
    code ? (
        <Alert variant="error" className="flex-col gap-0">
            <p>
                <code>{code}</code>
            </p>
            <p>{getMessage(code)}</p>
        </Alert>
    ) : null

const getMessage = (errorCode: RaidHubErrorCode) => {
    switch (errorCode) {
        case "PlayerPrivateProfileError":
            return "The owner of this profile has chosen to keep their activity history private. No Peeking!"
        case "PlayerNotFoundError":
            return "This profile does not exist in RaidHub's database."
        default:
            return "An error occurred"
    }
}
