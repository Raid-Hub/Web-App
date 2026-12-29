import { Backpack } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { getBungieDisplayName } from "~/lib/destiny"
import { teamPlayers } from "~/lib/pgcr/roster"
import { InstanceLoadouts } from "~/lib/profile/InstanceLoadouts"
import { trpc } from "~/lib/trpc"
import loadoutText from "~/messages/en/pgcr-loadout.json"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "~/shad/dialog"
import { Input } from "~/shad/input"

type OwnedPlayer = { membershipId: string; name: string }

interface LoadoutModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    /** Players in this instance whose profile the signed-in user owns; the primary profile comes first. */
    ownedMembershipIds: readonly string[]
}

export const LoadoutModal = ({ open, onOpenChange, ownedMembershipIds }: LoadoutModalProps) => {
    const { data } = usePGCRContext()

    const players: OwnedPlayer[] = ownedMembershipIds.flatMap(membershipId => {
        const player = teamPlayers(data.players).find(
            p => p.playerInfo.membershipId === membershipId
        )
        return player ? [{ membershipId, name: getBungieDisplayName(player.playerInfo) }] : []
    })

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[520px]">
                {open && players.length > 0 && (
                    <LoadoutForm
                        players={players}
                        instanceId={data.instanceId}
                        onDone={() => onOpenChange(false)}
                    />
                )}
            </DialogContent>
        </Dialog>
    )
}

function LoadoutForm({
    players,
    instanceId,
    onDone
}: {
    players: OwnedPlayer[]
    instanceId: string
    onDone: () => void
}) {
    const { t } = useTranslations("pgcr-loadout", loadoutText)
    const utils = trpc.useUtils()
    const [membershipId, setMembershipId] = useState(players[0].membershipId)

    const { data: current, isLoading } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId: membershipId },
        { select: profile => profile?.instanceLoadouts[instanceId] ?? null }
    )

    const save = trpc.user.updateProfile.useMutation({
        onSuccess: (_, input) => {
            void utils.profile.getUnique.invalidate({
                destinyMembershipId: input.destinyMembershipId
            })
            toast.success(input.data.instanceLoadout?.loadout ? t("saved") : t("removed"))
            onDone()
        }
    })

    return (
        <LoadoutFields
            key={`${membershipId}-${current?.url ?? ""}-${isLoading}`}
            players={players}
            membershipId={membershipId}
            onMembershipChange={setMembershipId}
            current={current}
            isLoading={isLoading}
            isSaving={save.isLoading}
            error={save.error?.message ?? null}
            onSave={loadout =>
                save.mutate({
                    destinyMembershipId: membershipId,
                    data: { instanceLoadout: { instanceId, loadout } }
                })
            }
        />
    )
}

function LoadoutFields({
    players,
    membershipId,
    onMembershipChange,
    current,
    isLoading,
    isSaving,
    error,
    onSave
}: {
    players: OwnedPlayer[]
    membershipId: string
    onMembershipChange: (membershipId: string) => void
    current: { url: string; note?: string } | null | undefined
    isLoading: boolean
    isSaving: boolean
    error: string | null
    onSave: (loadout: { url: string; note?: string } | null) => void
}) {
    const { t } = useTranslations("pgcr-loadout", loadoutText)
    const [url, setUrl] = useState(current?.url ?? "")
    const [note, setNote] = useState(current?.note ?? "")

    return (
        <form
            className="flex flex-col gap-4"
            onSubmit={e => {
                e.preventDefault()
                onSave({ url, note: note || undefined })
            }}>
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    <Backpack className="size-5" />
                    {current ? t("edit") : t("attach")}
                </DialogTitle>
                <DialogDescription>{t("description")}</DialogDescription>
            </DialogHeader>

            {players.length > 1 && (
                <label className="flex flex-col gap-1 text-sm">
                    {t("player")}
                    <select
                        className="bg-background border-input h-9 border px-3 text-sm"
                        value={membershipId}
                        onChange={e => onMembershipChange(e.target.value)}>
                        {players.map(player => (
                            <option key={player.membershipId} value={player.membershipId}>
                                {player.name}
                            </option>
                        ))}
                    </select>
                </label>
            )}

            {error && <Alert variant="error">{error}</Alert>}

            <label className="flex flex-col gap-1 text-sm">
                {t("link")}
                <Input
                    type="url"
                    required
                    disabled={isLoading}
                    placeholder="https://dim.gg/…"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                />
            </label>
            <label className="flex flex-col gap-1 text-sm">
                {t("note")}
                <Input
                    type="text"
                    disabled={isLoading}
                    maxLength={InstanceLoadouts.MAX_NOTE_LENGTH}
                    placeholder={t("notePlaceholder")}
                    value={note}
                    onChange={e => setNote(e.target.value)}
                />
            </label>

            <DialogFooter className="gap-2">
                {current && (
                    <Button
                        type="button"
                        variant="ghost"
                        disabled={isSaving}
                        onClick={() => onSave(null)}>
                        {t("remove")}
                    </Button>
                )}
                <Button type="submit" disabled={isSaving || isLoading}>
                    {isSaving ? t("saving") : t("save")}
                </Button>
            </DialogFooter>
        </form>
    )
}
