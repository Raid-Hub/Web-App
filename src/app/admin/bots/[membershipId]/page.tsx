import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { BotsDashboard } from "~/components/admin/bots/bots-dashboard"

export const metadata: Metadata = {
    title: "Bots"
}

export default async function Page({ params }: { params: Promise<{ membershipId: string }> }) {
    const { membershipId } = await params
    if (!/^\d{1,19}$/.test(membershipId)) notFound()

    return <BotsDashboard membershipId={membershipId} />
}
