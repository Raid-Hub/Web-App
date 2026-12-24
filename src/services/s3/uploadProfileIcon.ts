import { saferFetch } from "~/lib/server/saferFetch"

export const uploadProfileIcon = async (
    file: File,
    upload: { uploadUrl: string; contentType: string }
) => {
    const res = await saferFetch(upload.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": upload.contentType },
        body: file
    })

    return res.ok
}
