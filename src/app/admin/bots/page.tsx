import { type Metadata } from "next"
import { BotsDashboard } from "~/components/admin/bots/bots-dashboard"

export const metadata: Metadata = {
    title: "Bots"
}

export default function Page() {
    return <BotsDashboard />
}
