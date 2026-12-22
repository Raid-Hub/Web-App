"use client"

import Image from "next/image"
import { useState, type ChangeEventHandler } from "react"
import { useForm, type SubmitHandler } from "react-hook-form"
import { useSession } from "~/hooks/app/useSession"
import { trpc } from "~/lib/trpc"
import { uploadProfileIcon } from "~/services/s3/uploadProfileIcon"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"
import { Label } from "~/shad/label"

type FormValues = {
    image: File
}

const IconUploadForm = () => {
    const { data: session, update: updateSession } = useSession()
    const [imageSrc, setImageSrc] = useState<string | null>(null)
    const [err, setErr] = useState<Error | null>(null)
    const { mutateAsync: createPresignedURL } = trpc.user.generatePresignedIconURL.useMutation()
    const {
        mutate: optimisticProfileUpdate,
        isLoading,
        error
    } = trpc.user.update.useMutation({
        onSuccess: () => {
            void updateSession()
            alert("Icon updated")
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
                    setErr(new Error("Please try again"))
                    return
                }

                const signedURL = await createPresignedURL({ fileType: fileType })

                const successfulUpload = await uploadProfileIcon(data.image, signedURL)
                if (!successfulUpload) {
                    setErr(new Error("Failed to upload Image"))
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
                setErr(new Error("Please try again"))
            }
        } catch (e) {
            console.error(e)
        }
    }

    const handleFileChange: ChangeEventHandler<HTMLInputElement> = event => {
        const file = event.target.files?.[0]
        if (file) {
            if (file.size > 256_000 /** 250 KB */) {
                setErr(new Error("File too large. Max: 256kb"))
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
            {imageSrc && <Image src={imageSrc} alt="selected icon" width={50} height={50} />}
            <div className="flex w-full max-w-sm flex-col gap-2">
                <Label htmlFor="account-icon">Icon</Label>
                <Input id="account-icon" type="file" accept="image/*" onChange={handleFileChange} />
            </div>
            <Button type="submit" size="sm" disabled={isLoading}>
                Save
            </Button>
            {err && <Alert variant="error">{err.message}</Alert>}
            {error && <Alert variant="error">{error.message}</Alert>}
        </form>
    )
}

export default IconUploadForm
