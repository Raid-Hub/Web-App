"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import profileErrors from "~/messages/en/profile-errors.json"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { type RaidHubErrorCode } from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"

export const useProfileErrorMessage = () => {
    const { t } = useTranslations("profile-errors", profileErrors)

    return (errorCode: RaidHubErrorCode) => {
        switch (errorCode) {
            case "PlayerPrivateProfileError":
                return t("private")
            case "PlayerNotFoundError":
                return t("notFound")
            default:
                return t("generic")
        }
    }
}

export const ProfileError = ({
    error,
    code = error instanceof RaidHubError ? error.errorCode : undefined
}: {
    error?: unknown
    code?: RaidHubErrorCode
}) => {
    const getMessage = useProfileErrorMessage()

    return code ? (
        <Alert variant="error" className="flex-col gap-0">
            <p>
                <code>{code}</code>
            </p>
            <p>{getMessage(code)}</p>
        </Alert>
    ) : null
}
