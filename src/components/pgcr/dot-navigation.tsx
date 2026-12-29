"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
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

    const navigate = useCallback(
        (instanceId: string) => router.push(`/pgcr/${instanceId}`),
        [router]
    )

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                query.get("player") != null ||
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
            navigate(target)
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [navigate, neighbors, query])

    if (!neighbors) return null

    return (
        <nav className="mx-auto flex w-full max-w-274 justify-end gap-2 px-2">
            <Button
                variant="ghost"
                size="sm"
                disabled={!neighbors.previous}
                aria-label={t("dotNavigation.previous")}
                title={t("dotNavigation.previous")}
                asChild={!!neighbors.previous}>
                {neighbors.previous ? (
                    <Link href={`/pgcr/${neighbors.previous}`}>
                        <ChevronLeft />
                        {t("dotNavigation.previous")}
                    </Link>
                ) : (
                    <>
                        <ChevronLeft />
                        {t("dotNavigation.previous")}
                    </>
                )}
            </Button>
            <Button
                variant="ghost"
                size="sm"
                disabled={!neighbors.next}
                aria-label={t("dotNavigation.next")}
                title={t("dotNavigation.next")}
                asChild={!!neighbors.next}>
                {neighbors.next ? (
                    <Link href={`/pgcr/${neighbors.next}`}>
                        {t("dotNavigation.next")}
                        <ChevronRight />
                    </Link>
                ) : (
                    <>
                        {t("dotNavigation.next")}
                        <ChevronRight />
                    </>
                )}
            </Button>
        </nav>
    )
}
