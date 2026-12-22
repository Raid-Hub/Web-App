import { type ReactNode } from "react"
import DestinyManifestManager from "~/components/providers/DestinyManifestManager"

export default function Layout({ children }: { children: ReactNode }) {
    return (
        <DestinyManifestManager>
            <div className="pgcr-backdrop min-h-body">{children}</div>
        </DestinyManifestManager>
    )
}
