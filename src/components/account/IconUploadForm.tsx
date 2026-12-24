"use client"

import { Trash2, Upload, UserRound } from "lucide-react"
import { useRef, useState, type ChangeEventHandler } from "react"
import { useForm, type SubmitHandler } from "react-hook-form"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import {
    PROFILE_PICTURE_MAX_BYTES,
    PROFILE_PICTURE_TYPES,
    isProfilePictureType
} from "~/lib/profile/ProfilePictureTypes"
import { trpc } from "~/lib/trpc"
import account from "~/messages/en/account.json"
import { uploadProfileIcon } from "~/services/s3/uploadProfileIcon"
import { Alert } from "~/shad/alert"
import { Avatar, AvatarFallback, AvatarImage } from "~/shad/avatar"
import { Button } from "~/shad/button"

type IconErrorKey = "iconTryAgain" | "iconUploadFailed" | "iconTooLarge"

type FormValues = {
    image: File
}

const IconUploadForm = () => {
    const { t } = useTranslations("account", account)
    const { data: session, update: updateSession } = useSession()
    const [imageSrc, setImageSrc] = useState<string | null>(null)
    const [err, setErr] = useState<IconErrorKey | null>(null)
    const fileInput = useRef<HTMLInputElement>(null)
    const { mutateAsync: createPresignedURL } = trpc.user.generatePresignedIconURL.useMutation()
    const {
        mutate: optimisticProfileUpdate,
        isLoading,
        error
    } = trpc.user.update.useMutation({
        onSuccess: async () => {
            await updateSession()
            clearSelection()
            alert(t("iconUpdated"))
        }
    })

    const { handleSubmit, setValue, resetField } = useForm<FormValues>({
        defaultValues: {}
    })

    const clearSelection = () => {
        resetField("image")
        setImageSrc(null)
        setErr(null)
        if (fileInput.current) fileInput.current.value = ""
    }

    const primaryProfile = session?.user.profiles.find(
        p => p.destinyMembershipId === session.primaryDestinyMembershipId
    )

    const removeIcon = () => {
        if (!primaryProfile) {
            setErr("iconTryAgain")
            return
        }
        clearSelection()
        optimisticProfileUpdate({
            data: { image: null },
            destinyMembershipId: primaryProfile.destinyMembershipId
        })
    }

    const onSubmit: SubmitHandler<FormValues> = async data => {
        try {
            if (data && primaryProfile) {
                const fileType = data.image.type
                if (!isProfilePictureType(fileType)) {
                    setErr("iconTryAgain")
                    return
                }

                const signedURL = await createPresignedURL({
                    fileType: fileType,
                    fileSize: data.image.size
                })

                const successfulUpload = await uploadProfileIcon(data.image, signedURL)
                if (!successfulUpload) {
                    setErr("iconUploadFailed")
                    return
                }

                optimisticProfileUpdate({
                    data: {
                        image: signedURL.publicUrl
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
            if (!isProfilePictureType(file.type)) {
                setErr("iconTryAgain")
                resetField("image")
                setImageSrc(null)
                return
            }
            if (file.size > PROFILE_PICTURE_MAX_BYTES) {
                setErr("iconTooLarge")
                resetField("image")
                setImageSrc(null)
                return
            }
            setErr(null)
            setValue("image", file)
            setImageSrc(URL.createObjectURL(file))
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-wrap items-center gap-3">
            <Avatar className="border-rule size-16 shrink-0 rounded-md border">
                <AvatarImage
                    src={imageSrc ?? session?.user.image ?? undefined}
                    alt={t("iconSelectedAlt")}
                />
                <AvatarFallback className="bg-raise rounded-md">
                    <UserRound className="text-muted-foreground size-8" />
                </AvatarFallback>
            </Avatar>
            <input
                ref={fileInput}
                type="file"
                accept={PROFILE_PICTURE_TYPES.join(",")}
                className="hidden"
                onChange={handleFileChange}
            />
            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInput.current?.click()}>
                <Upload className="size-4" />
                {t("iconChoose")}
            </Button>
            {imageSrc ? (
                <Button type="submit" size="sm" disabled={isLoading}>
                    {t("iconSave")}
                </Button>
            ) : (
                session?.user.image && (
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={isLoading}
                        onClick={removeIcon}>
                        <Trash2 className="size-4" />
                        {t("iconDelete")}
                    </Button>
                )
            )}
            {err && <Alert variant="error">{t(err)}</Alert>}
            {error && <Alert variant="error">{error.message}</Alert>}
        </form>
    )
}

export default IconUploadForm
