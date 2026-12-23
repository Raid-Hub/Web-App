"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import speedrunLeaderboards from "~/messages/en/speedrun-leaderboards.json"
import { SpeedrunComError } from "~/services/speedrun-com/SpeedrunComError"
import { Alert } from "~/shad/alert"

export const SpeedrunComErrorState = (props: { error: Error; boardUrl: string }) => {
    const { t } = useTranslations("speedrun-leaderboards", speedrunLeaderboards)
    const speedrunError = props.error instanceof SpeedrunComError ? props.error : null

    return (
        <Alert variant="error" className="mx-auto max-w-xl p-4 text-sm">
            <p className="font-semibold">{t("error.title")}</p>
            {speedrunError ? (
                <p className="mt-2">
                    {t("error.status", {
                        status: `${speedrunError.status}${speedrunError.statusText ? ` ${speedrunError.statusText}` : ""}`,
                        message: speedrunError.speedrunMessage
                    })}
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
                    {t("error.openBoard")}
                </a>
            </p>
        </Alert>
    )
}
