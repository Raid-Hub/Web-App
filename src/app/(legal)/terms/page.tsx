import { type Metadata } from "next"
import { baseMetadata } from "~/lib/metadata"
import { TermsAndConditions } from "./TermsAndConditions"

export const metadata: Metadata = {
    title: "Terms and Conditions",
    openGraph: {
        ...baseMetadata.openGraph,
        title: "Terms and Conditions"
    }
}

export default function Page() {
    return <TermsAndConditions />
}
