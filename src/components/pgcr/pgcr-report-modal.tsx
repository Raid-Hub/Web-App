import { zodResolver } from "@hookform/resolvers/zod"
import { AlertTriangle, Check } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import type z from "zod"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { getBungieDisplayName } from "~/lib/destiny"
import { teamPlayers } from "~/lib/pgcr/roster"
import { PgcrReportSchema, pgcrReportHeuristics, pgcrReportReasons } from "~/lib/reporting"
import { trpc } from "~/lib/trpc"
import common from "~/messages/en/common.json"
import report from "~/messages/en/pgcr-report.json"
import { Button } from "~/shad/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "~/shad/dialog"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "~/shad/form"
import { MultiSelect } from "~/shad/multi-select"
import { Textarea } from "~/shad/textarea"

type ReportFormValues = z.infer<ReturnType<typeof PgcrReportSchema.create>>

interface ReportModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    reporterProfiles: string[]
}

export const ReportModal = ({ open, onOpenChange, reporterProfiles }: ReportModalProps) => {
    const { data } = usePGCRContext()
    const { t } = useTranslations("pgcr-report", report)
    const { t: tCommon } = useTranslations("common", common)

    const form = useForm<ReportFormValues>({
        resolver: zodResolver(
            PgcrReportSchema.create({
                categories: t("validation.categories"),
                explanationRequired: t("validation.explanationRequired"),
                explanationMax: t("validation.explanationMax"),
                suspectedMin: t("validation.suspectedMin"),
                suspectedMax: t("validation.suspectedMax")
            })
        ),
        defaultValues: {
            categories: [],
            explanation: "",
            suspectedPlayers: [],
            heuristics: []
        }
    })

    const { isSuccess, isLoading, mutate } = trpc.reporting.reportPGCR.useMutation({
        onError: error => {
            toast.error(error.message)
        }
    })

    const submitHandler = form.handleSubmit(values => {
        mutate({
            ...values,
            instanceId: data.instanceId,
            selfParticipation: teamPlayers(data.players).some(player =>
                reporterProfiles.includes(player.playerInfo.membershipId)
            )
        })
    })

    const reportReasons = form.watch("categories")

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
                {isSuccess ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Check className="text-status-success mb-4 size-8" />
                        <h2 className="mb-2 text-xl font-semibold">{t("submitted")}</h2>
                        <p className="text-muted-foreground mb-6">{t("thanks")}</p>
                        <Button onClick={() => onOpenChange(false)}>{tCommon("close")}</Button>
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <AlertTriangle className="text-destructive h-5 w-5" />
                                {t("title")}
                            </DialogTitle>
                            <DialogDescription>{t("description")}</DialogDescription>
                        </DialogHeader>

                        <Form {...form}>
                            <form onSubmit={submitHandler} className="space-y-6">
                                <MultiSelect
                                    options={pgcrReportReasons.map(r => ({
                                        ...r,
                                        label: t(`reason.${r.id}`),
                                        value: r.id
                                    }))}
                                    control={form.control}
                                    name="categories"
                                    label={t("reasons.label")}
                                    description={t("reasons.description")}
                                />

                                {reportReasons.includes("cheating") && (
                                    <MultiSelect
                                        options={pgcrReportHeuristics.map(r => ({
                                            ...r,
                                            label: t(`heuristic.${r.id}`),
                                            value: r.id
                                        }))}
                                        control={form.control}
                                        name="heuristics"
                                        label={t("heuristics.label")}
                                        description={t("heuristics.description")}
                                    />
                                )}

                                <FormField
                                    control={form.control}
                                    name="explanation"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t("explanation.label")}</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder={t("explanation.placeholder")}
                                                    className="h-24 resize-none"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                {t("explanation.description")}
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <MultiSelect
                                    options={teamPlayers(data.players).map(player => ({
                                        id: player.playerInfo.membershipId,
                                        value: player.playerInfo.membershipId,
                                        label: getBungieDisplayName(player.playerInfo)
                                    }))}
                                    control={form.control}
                                    name="suspectedPlayers"
                                    label={t("suspected.label")}
                                    description={t("suspected.description")}
                                    selectAllLabel={t("selectAll")}
                                    unselectAllLabel={t("unselectAll")}
                                    showSelectAllButton
                                    showUnselectAllButton
                                />

                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => onOpenChange(false)}
                                        disabled={isLoading}>
                                        {t("cancel")}
                                    </Button>
                                    <Button type="submit" disabled={isLoading}>
                                        {isLoading ? t("submitting") : t("submit")}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </Form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    )
}
