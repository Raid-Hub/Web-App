"use client"

import {
    AlertTriangle,
    Backpack,
    Ban,
    Copy,
    Download,
    MoreVertical,
    Share2,
    ShieldCheck
} from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { isValidInstanceId } from "~/lib/destiny/routeParams"
import { teamPlayers } from "~/lib/pgcr/roster"
import { trpc } from "~/lib/trpc"
import menu from "~/messages/en/pgcr-menu.json"
import { useRaidHubBlacklist } from "~/services/raidhub/useRaidHubBlacklist"
import { Button } from "~/shad/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "~/shad/dropdown-menu"
import { BlacklistModal } from "./pgcr-blacklist-modal"
import { LoadoutModal } from "./pgcr-loadout-modal"
import { ReportModal } from "./pgcr-report-modal"

export const PGCRMenu = () => {
    const session = useSession()
    const { t } = useTranslations("pgcr-menu", menu)
    const { data, setIsBlacklisted, allowsReporting } = usePGCRContext()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isReportModalOpen, setIsReportModalOpen] = useState(false)
    const [isBlacklistModalOpen, setIsBlacklistModalOpen] = useState(false)
    const [isLoadoutModalOpen, setIsLoadoutModalOpen] = useState(false)

    const isAdmin = session.data?.user.role === "ADMIN"

    const unblacklistMutation = useRaidHubBlacklist(data.instanceId, {
        onSuccess: blacklisted => {
            setIsBlacklisted(blacklisted)
            toast.success(t("unblacklisted", { instanceId: data.instanceId }))
        },
        onError: error => {
            toast.error(t("unblacklistFailed", { instanceId: data.instanceId }), {
                description: error.message
            })
        }
    })

    const share = async () => {
        const url = window.location.href
        const isTouch = window.matchMedia("(pointer: coarse)").matches
        if (isTouch && typeof navigator.share === "function") {
            try {
                await navigator.share({ url, title: document.title })
                return
            } catch (error) {
                if (error instanceof DOMException && error.name === "AbortError") return
            }
        }
        await navigator.clipboard.writeText(url)
        toast.success(t("linkCopied"))
    }

    const copyImage = async () => {
        try {
            if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
                throw new Error("Image clipboard is not supported")
            }
            const response = await fetch(
                `/pgcr/${encodeURIComponent(data.instanceId)}/opengraph-image`
            )
            if (!response.ok) throw new Error("Failed to fetch activity image")
            const image = await response.blob()
            await navigator.clipboard.write([
                new ClipboardItem({ "image/png": new Blob([image], { type: "image/png" }) })
            ])
            toast.success(t("imageCopied"))
        } catch {
            toast.error(t("imageCopyFailed"))
        }
    }

    const downloadImage = () => {
        const link = document.createElement("a")
        link.href = `/pgcr/${encodeURIComponent(data.instanceId)}/opengraph-image`
        link.download = `raidhub-run-${data.instanceId}.png`
        document.body.appendChild(link)
        link.click()
        link.remove()
    }

    const isSignedIn = session.status === "authenticated"

    const ownedMembershipIds = useMemo(() => {
        const profiles = session.data?.user.profiles ?? []
        return teamPlayers(data.players)
            .filter(p => profiles.some(o => o.destinyMembershipId === p.playerInfo.membershipId))
            .map(p => p.playerInfo.membershipId)
            .sort(
                (a, b) =>
                    Number(profiles.find(o => o.destinyMembershipId === b)?.isPrimary) -
                    Number(profiles.find(o => o.destinyMembershipId === a)?.isPrimary)
            )
    }, [session.data, data.players])

    const canEditLoadout =
        isSignedIn && isValidInstanceId(data.instanceId) && ownedMembershipIds.length > 0

    const { data: hasLoadout } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId: ownedMembershipIds[0] },
        {
            select: profile => !!profile?.instanceLoadouts[data.instanceId],
            enabled: canEditLoadout
        }
    )

    const canReport = isSignedIn && allowsReporting
    return (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="icon"
                className="bg-background hover:bg-raise"
                aria-label={t("share")}
                title={t("share")}
                onClick={share}>
                <Share2 className="h-4 w-4" />
            </Button>
            <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="bg-background hover:bg-raise"
                        aria-label={t("options")}>
                        <MoreVertical className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={() => void copyImage()}>
                        <Copy className="mr-2 h-4 w-4" />
                        <span>{t("copyImage")}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer" onClick={downloadImage}>
                        <Download className="mr-2 h-4 w-4" />
                        <span>{t("downloadImage")}</span>
                    </DropdownMenuItem>

                    {canEditLoadout && (
                        <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => {
                                setIsMenuOpen(false)
                                setIsLoadoutModalOpen(true)
                            }}>
                            <Backpack className="mr-2 h-4 w-4" />
                            <span>{hasLoadout ? t("editLoadout") : t("attachLoadout")}</span>
                        </DropdownMenuItem>
                    )}

                    {canReport && (
                        <DropdownMenuItem
                            className="text-destructive cursor-pointer"
                            onClick={() => {
                                setIsMenuOpen(false)
                                setIsReportModalOpen(true)
                            }}>
                            <AlertTriangle className="mr-2 h-4 w-4" />
                            <span>{t("report")}</span>
                        </DropdownMenuItem>
                    )}

                    {canReport &&
                        isAdmin &&
                        (data.isBlacklisted ? (
                            <DropdownMenuItem
                                className="cursor-pointer"
                                disabled={unblacklistMutation.isLoading}
                                onSelect={event => {
                                    event.preventDefault()
                                    unblacklistMutation.mutate({
                                        removeBlacklist: true,
                                        reason: "Instance cleared from blacklist"
                                    })
                                }}>
                                <ShieldCheck className="mr-2 h-4 w-4" />
                                <span>{t("removeBlacklist")}</span>
                            </DropdownMenuItem>
                        ) : (
                            <DropdownMenuItem
                                className="text-destructive cursor-pointer"
                                onClick={() => {
                                    setIsMenuOpen(false)
                                    setIsBlacklistModalOpen(true)
                                }}>
                                <Ban className="mr-2 h-4 w-4" />
                                <span>{t("blacklist")}</span>
                            </DropdownMenuItem>
                        ))}
                </DropdownMenuContent>
            </DropdownMenu>
            <ReportModal
                reporterProfiles={session.data?.user.profiles.map(p => p.destinyMembershipId) ?? []}
                open={isReportModalOpen}
                onOpenChange={setIsReportModalOpen}
            />
            <LoadoutModal
                open={isLoadoutModalOpen}
                onOpenChange={setIsLoadoutModalOpen}
                ownedMembershipIds={ownedMembershipIds}
            />
            <BlacklistModal
                open={isBlacklistModalOpen}
                onOpenChange={setIsBlacklistModalOpen}
                onSuccess={blacklisted => {
                    setIsBlacklisted(blacklisted)
                    toast.success(t("blacklisted", { instanceId: data.instanceId }))
                }}
            />
        </div>
    )
}
