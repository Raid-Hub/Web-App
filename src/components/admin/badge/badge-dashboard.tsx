import { PageHeader } from "~/shad/page-header"
import { AddBadgeForm } from "./add-badge-form"
import { BadgesDisplay } from "./badges-display"
import { CreateBadgeForm } from "./create-badge-form"
import { RemoveBadgeForm } from "./remove-badge-form"

export function BadgeDashboard() {
    return (
        <>
            <PageHeader
                label="Admin"
                title="Badges"
                description="Create badges and assign them to players."
            />
            <div className="flex flex-col gap-8">
                <BadgesDisplay />
                <div className="grid items-start gap-6 lg:grid-cols-3">
                    <CreateBadgeForm />
                    <AddBadgeForm />
                    <RemoveBadgeForm />
                </div>
            </div>
        </>
    )
}
