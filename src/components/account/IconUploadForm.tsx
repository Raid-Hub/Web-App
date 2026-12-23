"use client"

import Image from "next/image"
import { useState, type ChangeEventHandler } from "react"
import { useForm, type SubmitHandler } from "react-hook-form"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { trpc } from "~/lib/trpc"
import account from "~/messages/en/account.json"
import { uploadProfileIcon } from "~/services/s3/uploadProfileIcon"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"
import { Label } from "~/shad/label"

type IconErrorKey = "iconTryAgain" | "iconUploadFailed" | "iconTooLarge"

type FormValues = {
    image: File
}

const IconUploadForm = () => {
    const { t } = useTranslations("account", account)
    const { data: session, update: updateSession } = useSession()
    const [imageSrc, setImageSrc] = useState<string | null>(null)
    const [err, setErr] = useState<IconErrorKey | null>(null)
    const { mutateAsync: createPresignedURL } = trpc.user.generatePresignedIconURL.useMutation()
    const {
        mutate: optimisticProfileUpdate,
        isLoading,
        error
    } = trpc.user.update.useMutation({
        onSuccess: () => {
            void updateSession()
            alert(t("iconUpdated"))
        }
    })

    const { handleSubmit, setValue, resetField } = useForm<FormValues>({
        defaultValues: {}
    })

    const onSubmit: SubmitHandler<FormValues> = async data => {
        try {
            const primaryProfile = session?.user.profiles.find(
                p => p.destinyMembershipId === session.primaryDestinyMembershipId
            )
            if (data && primaryProfile) {
                const fileType = data.image.type
                if (!fileType) {
                    setErr("iconTryAgain")
                    return
                }

                const signedURL = await createPresignedURL({ fileType: fileType })

                const successfulUpload = await uploadProfileIcon(data.image, signedURL)
                if (!successfulUpload) {
                    setErr("iconUploadFailed")
                    return
                }

                const newIconUrl = signedURL.url + signedURL.fields.key

                optimisticProfileUpdate({
                    data: {
                        image: newIconUrl
                    },
                    destinyMembershipId: primaryProfile.destinyMembershipId
                })
            } else {
                setErr("iconTryAgain")
            }
        } catch (e) {
            console.error(e)
        }
    }

    const handleFileChange: ChangeEventHandler<HTMLInputElement> = event => {
        const file = event.target.files?.[0]
        if (file) {
            if (file.size > 256_000 /** 250 KB */) {
                setErr("iconTooLarge")
                resetField("image")
                setImageSrc(null)
                return
            }
            setValue("image", file)
            setImageSrc(URL.createObjectURL(file))
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-wrap items-end gap-4">
            {imageSrc && <Image src={imageSrc} alt={t("iconSelectedAlt")} width={50} height={50} />}
            <div className="flex w-full max-w-sm flex-col gap-2">
                <Label htmlFor="account-icon">{t("iconLabel")}</Label>
                <Input id="account-icon" type="file" accept="image/*" onChange={handleFileChange} />
            </div>
            <Button type="submit" size="sm" disabled={isLoading}>
                {t("iconSave")}
            </Button>
            {err && <Alert variant="error">{t(err)}</Alert>}
            {error && <Alert variant="error">{error.message}</Alert>}
        </form>
    )
}

export default IconUploadForm
