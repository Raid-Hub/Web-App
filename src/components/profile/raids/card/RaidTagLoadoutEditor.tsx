"use client"

import { Backpack } from "lucide-react"
import { useState } from "react"
import { useAttributedRaidName } from "~/hooks/useAttributedRaidName"
import { RaidTagLoadouts, type TagLoadout } from "~/lib/profile/RaidTagLoadouts"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/shad/dialog"
import { Input } from "~/shad/input"

type Props = {
    tagActivity: RaidHubInstanceForPlayer
    current: TagLoadout | undefined
    isSaving: boolean
    error: string | null
    onSave: (loadout: { url: string; note?: string } | null) => Promise<unknown>
}

/** Lets the profile owner attach a DIM loadout link and a short note to a raid tag. */
export function RaidTagLoadoutEditor({ tagActivity, current, isSaving, error, onSave }: Props) {
    const label = useAttributedRaidName(tagActivity, { excludeRaidName: true, includeFresh: true })
    const [open, setOpen] = useState(false)
    const [url, setUrl] = useState("")
    const [note, setNote] = useState("")

    const openEditor = () => {
        setUrl(current?.url ?? "")
        setNote(current?.note ?? "")
        setOpen(true)
    }

    if (!label) return null

    const save = (loadout: { url: string; note?: string } | null) =>
        onSave(loadout).then(
            () => setOpen(false),
            () => undefined
        )

    return (
        <>
            <button
                type="button"
                title={`Attach a DIM loadout to the ${label} tag`}
                aria-label={`Attach a DIM loadout to the ${label} tag`}
                className="border-line flex h-full cursor-pointer items-center border bg-black/50 px-1 text-white hover:bg-black/70"
                onClick={openEditor}>
                <Backpack size={12} />
            </button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{label} loadout</DialogTitle>
                        <DialogDescription>
                            Visitors see a Loadout link on this tag that opens your DIM loadout in a
                            new tab. Use a share link from dim.gg or app.destinyitemmanager.com.
                        </DialogDescription>
                    </DialogHeader>
                    {error && <Alert variant="error">{error}</Alert>}
                    <form
                        className="flex flex-col gap-3"
                        onSubmit={e => {
                            e.preventDefault()
                            void save({ url, note: note || undefined })
                        }}>
                        <label className="flex flex-col gap-1 text-sm">
                            DIM loadout link
                            <Input
                                type="url"
                                required
                                placeholder="https://dim.gg/…"
                                value={url}
                                onChange={e => setUrl(e.target.value)}
                            />
                        </label>
                        <label className="flex flex-col gap-1 text-sm">
                            Note (optional)
                            <Input
                                type="text"
                                maxLength={RaidTagLoadouts.MAX_NOTE_LENGTH}
                                placeholder="Which build this is for"
                                value={note}
                                onChange={e => setNote(e.target.value)}
                            />
                        </label>
                        <div className="flex flex-wrap justify-between gap-2">
                            <Button type="submit" disabled={isSaving}>
                                Save loadout
                            </Button>
                            {current && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    disabled={isSaving}
                                    onClick={() => void save(null)}>
                                    Remove loadout
                                </Button>
                            )}
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    )
}
