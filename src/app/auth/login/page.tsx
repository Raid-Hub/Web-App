"use client"

import { useSearchParams } from "next/navigation"
import { z } from "zod"
import { PageWrapper } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { AuthClient } from "~/lib/auth/AuthClient"
import auth from "~/messages/en/auth.json"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"

export default function Page() {
    const query = useSearchParams()
    const { t } = useTranslations("auth", auth)

    const callbackUrl = z
        .string()
        .url()
        .transform(cb => (cb === "/login" ? "" : cb))
        .default("")
        .safeParse(query.get("callbackUrl"))

    const error = query.get("error")

    return (
        <main>
            <PageWrapper>
                <PageHeader
                    label={t("pageLabel")}
                    title={t("loginTitle")}
                    description={t("loginDescription")}
                />
                {error ? (
                    <Alert variant="error">{t("loginError", { error })}</Alert>
                ) : (
                    <Button
                        onClick={() =>
                            AuthClient.signIn({
                                callbackUrl: callbackUrl.success ? callbackUrl.data : undefined
                            })
                        }>
                        {t("loginButton")}
                    </Button>
                )}
            </PageWrapper>
        </main>
    )
}
