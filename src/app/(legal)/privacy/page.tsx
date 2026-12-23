import { type Metadata } from "next"
import { baseMetadata } from "~/lib/metadata"
import { PrivacyPolicy } from "./PrivacyPolicy"

export const metadata: Metadata = {
    title: "Privacy Policy",
    openGraph: {
        ...baseMetadata.openGraph,
        title: "Privacy Policy"
    }
}

export default function Page() {
    return <PrivacyPolicy />
}
