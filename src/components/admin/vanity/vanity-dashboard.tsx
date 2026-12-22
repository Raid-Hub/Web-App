import { PageHeader } from "~/shad/page-header"
import { AddVanityForm } from "./add-vanity-form"
import { RemoveVanityForm } from "./remove-vanity-form"

export function VanityDashboard() {
    return (
        <>
            <PageHeader
                label="Admin"
                title="Vanity URLs"
                description="Create or remove custom vanity URLs for players."
            />
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <AddVanityForm />
                <RemoveVanityForm />
            </div>
        </>
    )
}
