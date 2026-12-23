"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import { Button } from "~/shad/button"

const TagChoices = dynamic(() => import("./TagChoices").then(m => m.TagChoices), {
    ssr: false,
    loading: () => <p className="text-muted-foreground text-sm">Loading your clears…</p>
})

/** Loads a player's clear history only after the owner asks for it. */
export function TagSelector({ destinyMembershipId }: { destinyMembershipId: string }) {
    const [open, setOpen] = useState(false)

    return open ? (
        <TagChoices destinyMembershipId={destinyMembershipId} />
    ) : (
        <div className="flex flex-col items-start gap-2">
            <p className="text-muted-foreground text-sm">
                Pick which clear each raid tag on your profile links to.
            </p>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
                Choose tags
            </Button>
        </div>
    )
}
