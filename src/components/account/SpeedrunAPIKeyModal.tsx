"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import React, { useMemo } from "react"
import { useForm, type SubmitHandler } from "react-hook-form"
import { z } from "zod"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { trpc } from "~/lib/trpc"
import account from "~/messages/en/account.json"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"

type FormSchemaType = { apiKey: string }

export default React.forwardRef<HTMLDialogElement, { refetchSocials: () => void }>(
    function SpeedrunAPIKeyModal({ refetchSocials }, ref) {
        const { t, rich } = useTranslations("account", account)
        const zFormSchema = useMemo(
            () =>
                z.object({
                    apiKey: z
                        .string()
                        .min(20, { message: t("speedrunKeyTooShort") })
                        .max(30, { message: t("speedrunKeyTooLong") })
                }),
            [t]
        )
        const closeModal = () => {
            if (typeof ref === "object") {
                ref?.current?.close()
            }
        }
        const {
            mutate: updateAPIKey,
            isError,
            error,
            isLoading
        } = trpc.user.createSpeedrunComAccount.useMutation({
            onSuccess() {
                closeModal()
                refetchSocials()
                reset()
            }
        })
        const {
            handleSubmit,
            register,
            formState: { errors },
            reset
        } = useForm<FormSchemaType>({
            resolver: zodResolver(zFormSchema)
        })

        const onSubmit: SubmitHandler<FormSchemaType> = data => {
            updateAPIKey(data)
        }

        const err = isError ? error : errors.apiKey

        return (
            <dialog
                className="bg-panel text-foreground border-line backdrop:bg-background/80 [&_a]:text-raidhub fixed z-10 w-full max-w-[700px] rounded-lg border p-6 [&_em]:font-medium [&_li]:py-0.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-3"
                ref={ref}>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={closeModal}
                    className="absolute top-2 right-2">
                    x
                </Button>
                <h3 className="mb-3 text-lg font-semibold">{t("speedrunTitle")}</h3>
                <p>
                    {rich("speedrunIntro", {
                        link: (
                            <Link
                                href="https://www.speedrun.com/settings/api#:~:text=Show%20API-,Key,-English"
                                target="_blank">
                                speedrun.com/settings/api
                            </Link>
                        )
                    })}
                </p>
                <p>{t("speedrunNoCredentials")}</p>
                <h4 className="mb-2 text-sm font-semibold">{t("speedrunFullSteps")}</h4>
                <ol>
                    <li>
                        {rich("speedrunStepLogin", {
                            link: (
                                <Link href="https://www.speedrun.com/" target="_blank">
                                    www.speedrun.com
                                </Link>
                            )
                        })}
                    </li>
                    <li>{t("speedrunStepIcon")}</li>
                    <li>{rich("speedrunStepSettings", { label: <em>Settings</em> })}</li>
                    <li>{rich("speedrunStepDevelopers", { label: <em>Developers</em> })}</li>
                    <li>{rich("speedrunStepApiKey", { label: <em>API Key</em> })}</li>
                    <li>{rich("speedrunStepShowKey", { label: <em>Show API Key</em> })}</li>
                    <li>{t("speedrunStepCopy")}</li>
                    <li>{t("speedrunStepPaste")}</li>
                    <li>{rich("speedrunStepSubmit", { label: <em>{t("speedrunSubmit")}</em> })}</li>
                </ol>
                <p>{rich("speedrunPrivacy", { label: <em>Regenerate</em> })}</p>

                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-wrap gap-2">
                    <Input
                        type="text"
                        id="api-key"
                        placeholder={t("speedrunPlaceholder")}
                        className="max-w-sm flex-1"
                        {...register("apiKey")}
                    />
                    <Button type="submit" disabled={isLoading}>
                        {t("speedrunSubmit")}
                    </Button>
                    {err && (
                        <Alert variant="error" className="w-full">
                            {err.message}
                        </Alert>
                    )}
                </form>
            </dialog>
        )
    }
)
