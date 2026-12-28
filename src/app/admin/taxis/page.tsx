import { type Metadata } from "next"
import { TaxisDashboard } from "~/components/admin/taxis/taxis-dashboard"

export const metadata: Metadata = {
    title: "Taxis"
}

export default function Page() {
    return <TaxisDashboard />
}
