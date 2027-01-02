"use client"

import { useQuery } from "@tanstack/react-query"
import { ChevronRight } from "lucide-react"
import Image from "next/image"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useTriumphRecords } from "~/hooks/profile/useRaidSeals"
import { bungieProfileIconUrl } from "~/lib/destiny"
import { type RaidSeal } from "~/lib/profile/RaidSeals"
import { type TriumphRecords } from "~/lib/profile/TriumphRecords"
import { cn } from "~/lib/tw"
import profileSeals from "~/messages/en/profile-seals.json"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/shad/dialog"
import { Skeleton } from "~/shad/skeleton"
import { SealIcon } from "./SealIcon"

/** Destiny's objective box: a square outline, filled once complete. */
const CompletionBox = ({ complete, className }: { complete: boolean; className?: string }) => (
    <span
        aria-hidden
        className={cn("border-muted-foreground/70 block size-3 shrink-0 border p-0.5", className)}>
        {complete && <span className="bg-status-success block size-full" />}
    </span>
)

type TriumphDefinitions = Partial<
    Record<
        string,
        {
            name: string
            description: string
            icon: string | null
            objectives: Partial<Record<string, string>>
        }
    >
>

const Triumph = ({
    hash,
    definition,
    records
}: {
    hash: number
    definition: NonNullable<TriumphDefinitions[string]>
    records: TriumphRecords
}) => {
    const earned = records.isEarned(hash)
    const objectives = records.objectives(hash)
    const complete = objectives.filter(o => o.complete).length

    return (
        <li className="border-line flex gap-3 border-t px-5 py-2.5">
            {definition.icon && (
                <Image
                    src={bungieProfileIconUrl(definition.icon)}
                    alt=""
                    width={36}
                    height={36}
                    unoptimized
                    className={cn("size-9 shrink-0", !earned && "opacity-50 grayscale")}
                />
            )}
            <div className="min-w-0 flex-1">
                <div className={cn("text-sm font-bold", earned && "text-subtle")}>
                    {definition.name}
                </div>
                <p className="text-muted-foreground mt-0.5 text-xs">{definition.description}</p>
                <ul className="mt-1.5 flex flex-col gap-0.5 text-xs">
                    {objectives.map(objective => (
                        <li
                            key={objective.objectiveHash}
                            className={cn(
                                "flex items-center gap-1.5",
                                objective.complete && "text-muted-foreground"
                            )}>
                            <CompletionBox complete={!!objective.complete} />
                            {definition.objectives[objective.objectiveHash]}
                            {objective.completionValue > 1 && (
                                <span className="text-subtle">
                                    {objective.progress ?? 0} / {objective.completionValue}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
            <div className="text-subtle text-xs font-bold">
                {earned ? (
                    <CompletionBox complete className="size-4" />
                ) : (
                    objectives.length > 1 && `${complete} / ${objectives.length}`
                )}
            </div>
        </li>
    )
}

export const SealDialog = ({ seal, onClose }: { seal: RaidSeal; onClose: () => void }) => {
    const { t, language } = useTranslations("profile-seals", profileSeals)
    const { getActivityString } = useRaidHubManifest()
    const records = useTriumphRecords()
    const { data: definitions } = useQuery({
        queryKey: ["raid-seal-triumphs", language],
        queryFn: async (): Promise<TriumphDefinitions> =>
            (language === "es"
                ? await import("~/lib/profile/seal-data/triumphs.es.json")
                : await import("~/lib/profile/seal-data/triumphs.en.json")
            ).default,
        staleTime: Infinity
    })
    const activity = getActivityString(seal.activityIds[0])

    const summarize = (hashes: readonly number[]) => {
        const visible = records ? hashes.filter(hash => !records.isHidden(hash)) : []
        const done = visible.filter(hash => records?.isEarned(hash)).length
        return { visible, done, complete: done === visible.length }
    }

    const sealSummary = summarize(seal.triumphs)
    const otherSummary = summarize(seal.otherTriumphs)

    // A finished section folds away so that the unfinished one is on screen
    const section = (
        heading: string,
        { visible, done, complete }: ReturnType<typeof summarize>,
        otherComplete: boolean
    ) => {
        if (!records || !definitions || !visible.length) return null

        return (
            <details className="group" open={!complete || otherComplete}>
                <summary className="border-line bg-deep text-subtle flex cursor-pointer list-none items-center gap-2 border-t px-5 py-2.5 text-xs font-semibold tracking-wider uppercase [&::-webkit-details-marker]:hidden">
                    <ChevronRight className="size-3.5 transition-transform group-open:rotate-90" />
                    {heading}
                    <span className="text-foreground ml-auto">
                        {done} / {visible.length}
                    </span>
                </summary>
                <ul>
                    {visible
                        .toSorted(
                            (a, b) => Number(records.isEarned(a)) - Number(records.isEarned(b))
                        )
                        .map(hash => {
                            const definition = definitions[hash]
                            return (
                                definition && (
                                    <Triumph
                                        key={hash}
                                        hash={hash}
                                        definition={definition}
                                        records={records}
                                    />
                                )
                            )
                        })}
                </ul>
            </details>
        )
    }

    return (
        <Dialog open onOpenChange={open => !open && onClose()}>
            <DialogContent
                onOpenAutoFocus={event => {
                    // Focus the dialog itself so no section header opens with a focus ring
                    event.preventDefault()
                    ;(event.currentTarget as HTMLElement).focus()
                }}
                className="bg-card flex h-[min(85dvh,44rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
                <div className="flex items-center gap-4 px-5 py-4 pr-12">
                    <SealIcon icon={seal.icon} status={seal.status} size={56} />
                    <div className="min-w-0 flex-1">
                        <DialogTitle className="text-xl font-extrabold">{seal.title}</DialogTitle>
                        <DialogDescription>
                            {activity}
                            {seal.status === "unavailable" &&
                                `. ${t("howEarned", { total: seal.total, activity })}`}
                        </DialogDescription>
                        <div className="bg-raise mt-2 h-1">
                            <div
                                className="bg-logo h-1"
                                style={{ width: `${(seal.done / (seal.total || 1)) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">
                    {definitions && records ? (
                        <>
                            {section(t("sealTriumphs"), sealSummary, otherSummary.complete)}
                            {section(t("otherTriumphs"), otherSummary, sealSummary.complete)}
                        </>
                    ) : (
                        <Skeleton className="m-5 h-40" />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
