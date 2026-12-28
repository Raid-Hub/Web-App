import { zodResolver } from "@hookform/resolvers/zod"
import Image from "next/image"
import { useEffect, useMemo, type ComponentPropsWithoutRef, type ReactNode } from "react"
import { FormProvider, useFieldArray, useForm, useFormContext } from "react-hook-form"
import { usePageProps } from "~/components/PageWrapper"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSeasons } from "~/hooks/dexie"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { type ProfileProps } from "~/lib/profile/types"
import { cn } from "~/lib/tw"
import profileFinder from "~/messages/en/profile-finder.json"
import { type InstanceFinderQuery } from "~/services/raidhub/types"
import { useRaidHubResolvePlayer } from "~/services/raidhub/useRaidHubResolvePlayer"
import { Button } from "~/shad/button"
import { FinderPlayerSearch } from "./InstanceFinderPlayerSearch"
import { FormSchema, type FormState } from "./instanceFinderSchema"

const playerCountOptions = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: `${i + 1}`
}))

export const InstanceFinderForm = ({
    onSubmit
}: {
    onSubmit: (data: InstanceFinderQuery) => void
}) => {
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const { t } = useTranslations("profile-finder", profileFinder)
    const player = useRaidHubResolvePlayer(destinyMembershipId)

    const booleanOptions = useMemo(
        () => [
            { value: true, label: t("form.yes") },
            { value: false, label: t("form.no") }
        ],
        [t]
    )

    const form = useForm({
        resolver: zodResolver(FormSchema)
    })
    const playersArray = useFieldArray({
        control: form.control,
        name: "players"
    })

    const {
        listedRaidIds,
        pantheonIds,
        getActivityString,
        getVersionString,
        getVersionsForActivity
    } = useRaidHubManifest()

    const activityOptions = useMemo(() => {
        const ids = [...listedRaidIds]
        for (const id of pantheonIds) {
            if (!ids.includes(id)) {
                ids.push(id)
            }
        }
        return ids.map(id => ({
            value: id,
            label: getActivityString(id)
        }))
    }, [listedRaidIds, pantheonIds, getActivityString])

    const selectedActivityId = form.watch("activityId")
    const parsedActivityId =
        selectedActivityId === "" || selectedActivityId === undefined
            ? undefined
            : Number(selectedActivityId)

    const versionOptions = useMemo(() => {
        if (parsedActivityId === undefined || Number.isNaN(parsedActivityId)) {
            return []
        }
        return getVersionsForActivity(parsedActivityId)
            .filter(version => version !== undefined)
            .map(version => ({
                value: version.id,
                label: getVersionString(version.id)
            }))
    }, [parsedActivityId, getVersionsForActivity, getVersionString])

    useEffect(() => {
        form.setValue("versionId", "")
    }, [parsedActivityId, form])

    const seasonsOptions =
        useSeasons({ reversed: true })?.map(season => ({
            value: season.seasonNumber,
            label: season.displayProperties.name || "Red War"
        })) ?? []

    return (
        <FormProvider {...form}>
            <form
                className="border-line flex flex-row flex-wrap gap-4 rounded-lg border p-4"
                onSubmit={form.handleSubmit(({ players, ...restOfData }) => {
                    onSubmit({
                        ...restOfData,
                        membershipIds: players?.length
                            ? players.map(player => player.membershipId)
                            : undefined
                    })
                })}>
                <FieldGroup fullWidth>
                    <Label>{t("form.players")}</Label>
                    <p className="text-muted-foreground text-xs">{t("form.playersHint")}</p>
                    <FinderPlayerSearch onSelect={player => playersArray.append(player)} />
                    <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(350px,100%),1fr))] gap-x-4 gap-y-2 max-md:grid-cols-[repeat(auto-fill,minmax(min(275px,100%),1fr))]">
                        {player.data && <SinglePlayerDisplay player={player.data} />}
                        {playersArray.fields.map((field, index) => (
                            <SinglePlayerDisplay player={field} key={field.membershipId}>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => playersArray.remove(index)}>
                                    {t("form.remove")}
                                </Button>
                            </SinglePlayerDisplay>
                        ))}
                    </div>
                </FieldGroup>
                <FieldGroup>
                    <Select
                        label={t("form.activity")}
                        options={activityOptions}
                        field="activityId"
                    />
                    <Select label={t("form.version")} options={versionOptions} field="versionId" />
                </FieldGroup>
                <FieldGroup>
                    <Select
                        label={t("form.completed")}
                        options={booleanOptions}
                        field="completed"
                    />
                    <Select label={t("form.fresh")} options={booleanOptions} field="fresh" />
                    <Select label={t("form.flawless")} options={booleanOptions} field="flawless" />
                </FieldGroup>
                <FieldGroup>
                    <Select
                        label={t("form.playerCount")}
                        options={playerCountOptions}
                        field="playerCount"
                    />
                    <Select
                        label={t("form.minPlayerCount")}
                        options={playerCountOptions}
                        field="minPlayerCount"
                    />
                    <Select
                        label={t("form.maxPlayerCount")}
                        options={playerCountOptions}
                        field="maxPlayerCount"
                    />
                </FieldGroup>
                <FieldGroup>
                    <Input label={t("form.minDuration")} type="number" field="minDurationSeconds" />
                    <Input label={t("form.maxDuration")} type="number" field="maxDurationSeconds" />
                </FieldGroup>
                <FieldGroup>
                    <Select label={t("form.season")} field="season" options={seasonsOptions} />
                    <Select
                        label={t("form.minSeason")}
                        field="minSeason"
                        options={seasonsOptions}
                    />
                    <Select
                        label={t("form.maxSeason")}
                        field="maxSeason"
                        options={seasonsOptions}
                    />
                </FieldGroup>
                <FieldGroup>
                    <Input label={t("form.minDate")} type="date" field="minDate" />
                    <Input label={t("form.maxDate")} type="date" field="maxDate" />
                </FieldGroup>
                <div className="flex min-w-full items-center justify-center gap-4">
                    <Button type="submit">{t("form.search")}</Button>
                    <Button
                        className="flex-1"
                        type="reset"
                        variant="destructive"
                        onClick={() => {
                            form.reset()
                            playersArray.remove()
                        }}>
                        {t("form.clear")}
                    </Button>
                </div>
            </form>
        </FormProvider>
    )
}

function SinglePlayerDisplay({
    player,
    children
}: {
    player: NonNullable<FormState["players"]>[number]
    children?: React.ReactNode
}) {
    return (
        <div className="border-line flex items-center justify-start gap-3 rounded-md border [&_button]:mr-3 [&_button]:ml-auto">
            <Image
                src={bungieProfileIconUrl(player.iconPath)}
                unoptimized
                alt={player.displayName ?? ""}
                width={48}
                height={48}
            />
            <div>{getBungieDisplayName(player)}</div>
            {children}
        </div>
    )
}

function Input({
    label,
    type = "text",
    field
}: {
    label: string
    type?: string
    field: keyof FormState
}) {
    const { register } = useFormContext<FormState>()
    return (
        <div className="flex flex-col">
            <Label>{label}</Label>
            <input
                type={type}
                className="border-input bg-background focus-visible:ring-ring h-9 rounded-md border px-3 text-sm outline-none focus-visible:ring-1"
                {...register(field)}
            />
        </div>
    )
}

function Select<T extends keyof FormState>({
    label,
    field,
    options
}: {
    label: string
    field: T
    options: {
        value: Exclude<FormState[T], undefined>
        label: string
    }[]
}) {
    const { register } = useFormContext<FormState>()
    const { t } = useTranslations("profile-finder", profileFinder)
    return (
        <div className="flex flex-col">
            <Label>{label}</Label>
            <select
                className="border-input bg-background focus-visible:ring-ring h-9 rounded-md border px-2 text-sm outline-none focus-visible:ring-1"
                {...register(field)}>
                <option value="">{t("form.notSelected")}</option>
                {options.map(option => (
                    <option key={String(option.value)} value={String(option.value)}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    )
}

const Label = (props: ComponentPropsWithoutRef<"label">) => (
    <label className="text-subtle mb-1 text-xs font-semibold tracking-wider uppercase" {...props} />
)

const FieldGroup = ({ fullWidth, children }: { fullWidth?: boolean; children: ReactNode }) => (
    <div
        className={cn(
            "flex min-w-48 flex-1 flex-col justify-start gap-3",
            fullWidth && "min-w-full"
        )}>
        {children}
    </div>
)
