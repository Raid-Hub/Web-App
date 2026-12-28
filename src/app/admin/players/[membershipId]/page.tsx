import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { PlayerStandingDashboard } from "~/components/admin/players/player-standing-dashboard"

export const metadata: Metadata = {
    title: "Player Standing"
}

export default async function Page({ params }: { params: Promise<{ membershipId: string }> }) {
    const { membershipId } = await params
    if (!/^\d{1,19}$/.test(membershipId)) notFound()

    return <PlayerStandingDashboard membershipId={membershipId} />
}
