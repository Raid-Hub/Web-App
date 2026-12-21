"use client"

import { useRef } from "react"
import { useActivityClusterGuardians } from "~/hooks/useActivityClusterGuardians"
import { useIsVisible } from "~/hooks/util/useIsVisible"
import { CLUSTER_GUARDIAN_DISPLAY_LIMIT } from "~/lib/activity/guardians"
import { type ActivityCluster } from "~/lib/activity/sessions"
import { cn } from "~/lib/tw"
import { GuardianChip } from "./GuardianChip"

export const ClusterGuardians = ({
    cluster,
    profileMembershipIds,
    className
}: {
    cluster: ActivityCluster
    profileMembershipIds: readonly string[]
    className?: string
}) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const isVisible = useIsVisible(containerRef, { rootMargin: "0px", threshold: 0.35 })
    const { guardians, isLoading, skip } = useActivityClusterGuardians(
        cluster,
        profileMembershipIds,
        { enabled: isVisible }
    )

    const teammates = guardians?.filter(guardian => !guardian.isProfilePlayer) ?? []

    if (!isVisible || skip || isLoading || teammates.length === 0) {
        return <div ref={containerRef} className={className} />
    }

    const visible = teammates.slice(0, CLUSTER_GUARDIAN_DISPLAY_LIMIT)
    const overflow = teammates.length - visible.length

    return (
        <div
            ref={containerRef}
            className={cn("flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1", className)}>
            {visible.map(guardian => (
                <GuardianChip key={guardian.playerInfo.membershipId} guardian={guardian} />
            ))}
            {overflow > 0 && (
                <span className="text-muted-foreground inline-flex items-center text-xs tabular-nums">
                    +{overflow}
                </span>
            )}
        </div>
    )
}
