import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { TaxisDashboard } from "~/components/admin/taxis/taxis-dashboard"

export const metadata: Metadata = {
    title: "Taxis"
}

export default async function Page({ params }: { params: Promise<{ membershipId: string }> }) {
    const { membershipId } = await params
    if (!/^\d{1,19}$/.test(membershipId)) notFound()

    return <TaxisDashboard membershipId={membershipId} />
}
