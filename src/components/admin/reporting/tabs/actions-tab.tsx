import { useQueryClient } from "@tanstack/react-query"
import { Check, Flag, Shield, ShieldCheck, Trash, TriangleAlert, X } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { getBungieDisplayName } from "~/lib/destiny"
import { trpc } from "~/lib/trpc"
import adminReporting from "~/messages/en/admin-reporting.json"
import { type RaidHubInstanceStandingResponse } from "~/services/raidhub/types"
import { useRaidHubBlacklist } from "~/services/raidhub/useRaidHubBlacklist"
import { Button } from "~/shad/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "~/shad/dialog"
import { Form, FormField } from "~/shad/form"
import { MultiSelect } from "~/shad/multi-select"
import { Textarea } from "~/shad/textarea"
import { type PGCRReportDetails } from "~/types/api"
import { ReportPanelItemBox } from "../report-panel-item-box"

export function ActionsTab({
    report,
    standing
}: {
    report: PGCRReportDetails
    standing: RaidHubInstanceStandingResponse
}) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isCurrentlyBlacklisted, setIsCurrentlyBlacklisted] = useState(!!standing.blacklist)

    const trpcUtils = trpc.useUtils()
    const closeMutation = trpc.admin.reporting.close.useMutation({
        onSuccess: () => {
            toast.success(t("toastClosed"))
            void trpcUtils.admin.reporting.details.invalidate({ reportId: report.reportId })
            void trpcUtils.admin.reporting.recent.invalidate()
        },
        onError: err => {
            toast.error(t("toastCloseFailed"), {
                description: err.message
            })
        }
    })
    const closeManyMutation = trpc.admin.reporting.closeMany.useMutation({
        onSuccess: () => {
            toast.success(t("toastClosedMany"))
            void trpcUtils.admin.reporting.details.invalidate({ reportId: report.reportId })
            void trpcUtils.admin.reporting.recent.invalidate()
        },
        onError: err => {
            toast.error(t("toastCloseManyFailed"), {
                description: err.message
            })
        }
    })
    const deleteMutation = trpc.admin.reporting.delete.useMutation({
        onSuccess: () => {
            toast.success(t("toastDeleted"))
        },
        onError: err => {
            toast.error(t("toastDeleteFailed"), {
                description: err.message
            })
            void trpcUtils.admin.reporting.details.invalidate({ reportId: report.reportId })
            void trpcUtils.admin.reporting.recent.invalidate()
        }
    })

    const queryClient = useQueryClient()
    const blacklistInstanceMutation = useRaidHubBlacklist(standing.instanceDetails.instanceId, {
        onSuccess: isBlacklisted => {
            setIsCurrentlyBlacklisted(isBlacklisted)
            setIsDialogOpen(false)
            toast.success(
                t(isBlacklisted ? "toastBlacklisted" : "toastUnblacklisted", {
                    instanceId: standing.instanceDetails.instanceId
                })
            )
            blacklistForm.reset()
            void queryClient.invalidateQueries({
                queryKey: ["raidhub", "reports", standing.instanceDetails.instanceId]
            })
        },
        onError: error => {
            toast.error(
                t(isCurrentlyBlacklisted ? "toastUnblacklistFailed" : "toastBlacklistFailed", {
                    instanceId: standing.instanceDetails.instanceId
                }),
                {
                    description: error.message
                }
            )
        }
    })

    const blacklistForm = useForm<{
        readonly reason: string
        readonly players: string[]
    }>({
        defaultValues: {
            reason: report.explanation,
            players: standing.players
                .filter(p => p.flags.length > 0)
                .map(p => p.playerInfo.membershipId)
        }
    })
    const blacklistReason = blacklistForm.watch("reason")
    const { isValid } = blacklistForm.formState

    const handleConfirmBlacklist = blacklistForm.handleSubmit(formValues => {
        blacklistInstanceMutation.mutate({
            reportId: report.reportId,
            removeBlacklist: false,
            reason: blacklistReason,
            players: formValues.players.map(membershipId => ({
                membershipId,
                reason: `Report #${report.reportId} - ${blacklistReason}`
            }))
        })
    })

    const handleUnblacklist = () => {
        blacklistInstanceMutation.mutate({
            reportId: report.reportId,
            reason: "Instance cleared from blacklist",
            removeBlacklist: true
        })
    }

    return (
        <div className="flex flex-wrap gap-4">
            <ReportPanelItemBox
                className="min-w-56"
                title={t("instanceActionsTitle")}
                description={t("instanceActionsDescription")}>
                <div className="space-y-2">
                    <Button
                        onClick={() => setIsDialogOpen(true)}
                        variant="outline"
                        className="w-full justify-start">
                        <Shield className="size-4" />
                        {t("blacklistInstance")}
                    </Button>
                    <Button
                        onClick={handleUnblacklist}
                        disabled={blacklistInstanceMutation.isLoading || !isCurrentlyBlacklisted}
                        variant="outline"
                        className="w-full justify-start">
                        <ShieldCheck className="size-4" />
                        {t("clearInstance")}
                    </Button>
                </div>
            </ReportPanelItemBox>

            <ReportPanelItemBox
                className="min-w-56"
                title={t("updateStatusTitle")}
                description={t("updateStatusDescription")}>
                <div className="flex flex-col gap-2">
                    <Button
                        disabled={report.status === "ACCEPTED"}
                        variant="constructive"
                        onClick={() =>
                            closeMutation.mutate({ reportId: report.reportId, status: "ACCEPTED" })
                        }>
                        <Check className="size-4" />
                        {t("acceptReport")}
                    </Button>
                    <Button
                        variant="constructive"
                        onClick={() =>
                            closeManyMutation.mutate({
                                instanceId: report.instanceId,
                                status: "ACCEPTED"
                            })
                        }>
                        <Check className="size-4" />
                        {t("acceptSimilar")}
                    </Button>
                    <Button
                        disabled={report.status === "REJECTED"}
                        variant="destructive"
                        onClick={() =>
                            closeMutation.mutate({ reportId: report.reportId, status: "REJECTED" })
                        }>
                        <X className="size-4" />
                        {t("rejectReport")}
                    </Button>
                    <Button
                        variant="destructive"
                        className="mt-4"
                        onClick={() => deleteMutation.mutate({ reportId: report.reportId })}>
                        <Trash className="size-4" />
                        {t("deleteReport")}
                    </Button>
                </div>
            </ReportPanelItemBox>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <Form {...blacklistForm}>
                        <form onSubmit={handleConfirmBlacklist} className="space-y-4">
                            <DialogHeader>
                                <DialogTitle>{t("blacklistInstance")}</DialogTitle>
                                <DialogDescription>
                                    {t("blacklistDialogDescription")}
                                </DialogDescription>
                            </DialogHeader>
                            <FormField
                                control={blacklistForm.control}
                                name="reason"
                                render={({ field }) => (
                                    <Textarea
                                        {...field}
                                        className="text-sm"
                                        placeholder={t("blacklistReasonPlaceholder")}
                                    />
                                )}
                            />
                            <MultiSelect
                                label={t("playersInvolved")}
                                control={blacklistForm.control}
                                options={standing.players.map(player => ({
                                    id: player.playerInfo.membershipId,
                                    label: (
                                        <div className="flex items-center gap-2">
                                            {getBungieDisplayName(player.playerInfo)}
                                            {player.flags.length > 0 && (
                                                <Flag size={16} className="text-status-error" />
                                            )}
                                            {report.players.includes(
                                                player.playerInfo.membershipId
                                            ) && (
                                                <TriangleAlert
                                                    size={16}
                                                    className="text-status-warning"
                                                />
                                            )}
                                        </div>
                                    ),
                                    value: player.playerInfo.membershipId
                                }))}
                                name="players"
                            />
                            <DialogFooter className="sm:justify-end">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => {
                                        setIsDialogOpen(false)
                                        blacklistForm.reset()
                                    }}>
                                    {t("cancel")}
                                </Button>
                                <Button
                                    type="submit"
                                    onClick={handleConfirmBlacklist}
                                    variant="destructive"
                                    disabled={blacklistInstanceMutation.isLoading || !isValid}>
                                    {t("blacklistInstance")}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
