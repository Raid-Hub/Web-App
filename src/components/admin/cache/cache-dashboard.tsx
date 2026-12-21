import { PageHeader } from "~/shad/page-header"
import { PurgeManifestForm } from "./purge-manifest-form"

export function CacheDashboard() {
    return (
        <>
            <PageHeader label="Admin" title="Cache" description="Refresh cached game data." />
            <div className="grid items-start gap-6 lg:grid-cols-3">
                <PurgeManifestForm />
            </div>
        </>
    )
}
