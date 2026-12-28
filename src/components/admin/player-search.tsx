"use client"

import { PlayerPicker } from "~/components/admin/PlayerPicker"

/** The player lookup at the top of an admin page. */
export function AdminPlayerSearch({
    label,
    busy,
    onSelect
}: {
    label: string
    busy: boolean
    onSelect: (membershipId: string) => void
}) {
    return (
        <div className="mb-6 max-w-xl">
            <PlayerPicker
                aria-label={label}
                disabled={busy}
                onPick={id => {
                    if (id) onSelect(id)
                }}
            />
        </div>
    )
}
