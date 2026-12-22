import { type Metadata } from "next"
import { PageHeader } from "~/shad/page-header"

export default async function Page() {
    return (
        <PageHeader
            label="Admin"
            title="Admin Dashboard"
            description="Use the sidebar to navigate to the different sections."
        />
    )
}

export const metadata: Metadata = {
    title: "Admin Dashboard"
}
