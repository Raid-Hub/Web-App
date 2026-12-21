"use client"

import Image from "next/image"
import { useState, type ChangeEventHandler } from "react"
import { useForm, type SubmitHandler } from "react-hook-form"
import { useSession } from "~/hooks/app/useSession"
import { trpc } from "~/lib/trpc"
import { uploadProfileIcon } from "~/services/s3/uploadProfileIcon"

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
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-row flex-wrap gap-[2em] rounded-[10px] bg-[#1a191941] p-[2em]">
            <div className="flex flex-row gap-[1em]">
                {imageSrc && <Image src={imageSrc} alt="selected icon" width={50} height={50} />}
                <div className="flex flex-col">
                    <label>Icon: </label>{" "}
                    <input type="file" accept="image/*" onChange={handleFileChange} />
                </div>
            </div>
            {err && <div className="text-[red]">{err.message}</div>}
            {error && <div className="text-[red]">{error.message}</div>}
            <button
                type="submit"
                disabled={isLoading}
                className="cursor-pointer self-center rounded-[15px] border-none p-[10px] font-extrabold uppercase transition-[background-color] duration-200 ease-out">
                Save
            </button>
        </form>
    )
}

export default IconUploadForm
