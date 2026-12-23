import { revalidateTag } from "next/cache"
import { PurgeManifestCard } from "./purge-manifest-card"

const purgeManifest = async () => {
    "use server"
    revalidateTag("manifest")
}

export function PurgeManifestForm() {
    return <PurgeManifestCard purge={purgeManifest} />
}
