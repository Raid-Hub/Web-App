"use client"

import { Pencil } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useAttributedRaidName } from "~/hooks/useAttributedRaidName"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/shad/dialog"

type Props = {
    current: RaidHubInstanceForPlayer
    candidates: readonly RaidHubInstanceForPlayer[]
    isOverridden: boolean
    isSaving: boolean
    error: string | null
    onChoose: (instanceId: string | null) => Promise<unknown>
}

/** Lets the profile owner pick which qualifying clear a raid tag links to. */
export function RaidTagPicker({
    current,
    candidates,
    isOverridden,
    isSaving,
    error,
    onChoose
}: Props) {
    const [open, setOpen] = useState(false)
    const label = useAttributedRaidName(current, { excludeRaidName: true, includeFresh: true })

    if (!label) return null

    const choose = (instanceId: string | null) =>
        onChoose(instanceId).then(
            () => setOpen(false),
            () => undefined
        )

    return (
        <>
            <button
                type="button"
                title={`Choose which clear the ${label} tag links to`}
                aria-label={`Choose which clear the ${label} tag links to`}
                className="border-line flex h-full cursor-pointer items-center border bg-black/50 px-1 text-white hover:bg-black/70"
                onClick={() => setOpen(true)}>
                <Pencil size={12} />
            </button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{label} tag</DialogTitle>
                        <DialogDescription>
                            {isOverridden
                                ? "Visitors see the clear you chose."
                                : "Visitors see the automatic pick. Choose a clear to use instead."}
                        </DialogDescription>
                    </DialogHeader>
                    {error && <Alert variant="error">{error}</Alert>}
                    <ul className="flex max-h-[50vh] flex-col gap-2 overflow-y-auto">
                        {candidates.map(candidate => {
                            const isCurrent = candidate.instanceId === current.instanceId
                            return (
                                <li
                                    key={candidate.instanceId}
                                    className={cn(
                                        "border-line flex flex-wrap items-center justify-between gap-2 border p-2 text-sm",
                                        isCurrent && "border-line-strong bg-white/5"
                                    )}>
                                    <Link
                                        href={`/pgcr/${candidate.instanceId}`}
                                        className="text-hyperlink hover:underline">
                                        {new Date(candidate.dateCompleted).toLocaleDateString()}
                                        {" · "}
                                        {secondsToHMS(candidate.duration, false)}
                                        {" · "}
                                        {candidate.playerCount}
                                        {candidate.playerCount === 1 ? " player" : " players"}
                                    </Link>
                                    <Button
                                        size="sm"
                                        variant={isCurrent ? "secondary" : "outline"}
                                        disabled={isSaving || (isCurrent && isOverridden)}
                                        onClick={() => void choose(candidate.instanceId)}>
                                        {isCurrent && isOverridden
                                            ? "Chosen"
                                            : isCurrent
                                              ? "Automatic pick"
                                              : "Use this clear"}
                                    </Button>
                                </li>
                            )
                        })}
                    </ul>
                    {isOverridden && (
                        <Button
                            variant="ghost"
                            disabled={isSaving}
                            onClick={() => void choose(null)}>
                            Use the automatic pick
                        </Button>
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}
