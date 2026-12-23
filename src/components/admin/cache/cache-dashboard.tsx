import { CacheHeader } from "./cache-header"
import { PurgeManifestForm } from "./purge-manifest-form"

export function CacheDashboard() {
    return (
        <>
            <CacheHeader />
            <div className="grid items-start gap-6 lg:grid-cols-3">
                <PurgeManifestForm />
            </div>
        </>
    )
}
