import { updateTag } from "next/cache"
import { getServerSession } from "~/lib/server/auth"
import { PurgeManifestCard } from "./purge-manifest-card"

const purgeManifest = async () => {
    "use server"
    const session = await getServerSession()
    if (session?.user.role !== "ADMIN") {
        throw new Error("Forbidden")
    }
    updateTag("manifest")
}

export function PurgeManifestForm() {
    return <PurgeManifestCard purge={purgeManifest} />
}
