"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { shouldIgnoreKeyboardShortcut } from "~/lib/navigation/shortcuts"
import { DotActivityState } from "~/lib/storage/dotActivityState"
import header from "~/messages/en/pgcr-header.json"
import { Button } from "~/shad/button"

type Neighbors = {
    previous: string | null
    next: string | null
}

export const DotNavigation = () => {
    const { data, query } = usePGCRContext()
    const router = useRouter()
    const { t } = useTranslations("pgcr-header", header)
    const [neighbors, setNeighbors] = useState<Neighbors | null>(null)

    useEffect(() => {
        setNeighbors(DotActivityState.neighbors(data.instanceId))
    }, [data.instanceId])

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                query.get("player") != null ||
                event.repeat ||
                event.defaultPrevented ||
                event.metaKey ||
                event.ctrlKey ||
                event.altKey ||
                event.shiftKey ||
                shouldIgnoreKeyboardShortcut(event) ||
                (event.target instanceof Element &&
                    event.target.closest(
                        '[role="tablist"], [role="dialog"], [role="menu"], [role="listbox"], [role="radiogroup"]'
                    ))
            ) {
                return
            }

            const target =
                event.key === "ArrowLeft"
                    ? neighbors?.previous
                    : event.key === "ArrowRight"
                      ? neighbors?.next
                      : null
            if (!target) return

            event.preventDefault()
            router.push(`/pgcr/${target}`)
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [router, neighbors, query])

    if (!neighbors) return null

    return (
        <nav className="flex gap-2">
            <NeighborButton instanceId={neighbors.previous} label={t("dotNavigation.previous")}>
                <ChevronLeft />
            </NeighborButton>
            <NeighborButton instanceId={neighbors.next} label={t("dotNavigation.next")}>
                <ChevronRight />
            </NeighborButton>
        </nav>
    )
}

const NeighborButton = ({
    instanceId,
    label,
    children
}: {
    instanceId: string | null
    label: string
    children: React.ReactNode
}) =>
    instanceId ? (
        <Button variant="outline" size="icon" className="bg-background hover:bg-raise" asChild>
            <Link href={`/pgcr/${instanceId}`} prefetch={false} aria-label={label} title={label}>
                {children}
            </Link>
        </Button>
    ) : (
        <Button
            variant="outline"
            size="icon"
            className="bg-background hover:bg-raise"
            aria-label={label}
            disabled>
            {children}
        </Button>
    )
