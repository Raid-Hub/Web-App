import { zodResolver } from "@hookform/resolvers/zod"
import Image from "next/image"
import { useEffect, useMemo, type ComponentPropsWithoutRef, type ReactNode } from "react"
import { FormProvider, useFieldArray, useForm, useFormContext } from "react-hook-form"
import { z } from "zod"
import { usePageProps } from "~/components/PageWrapper"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useSeasons } from "~/hooks/dexie"
import { type ProfileProps } from "~/lib/profile/types"
import { cn } from "~/lib/tw"
import { type InstanceFinderQuery } from "~/services/raidhub/types"
import { useRaidHubResolvePlayer } from "~/services/raidhub/useRaidHubResolvePlayer"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/util/destiny"
import { FinderPlayerSearch } from "./InstanceFinderPlayerSearch"

const zPreprocessEmptyStringAsUndefined = <T extends "boolean" | "number" | "string">(
    type: T
): z.ZodEffects<
    z.ZodOptional<ReturnType<(typeof z)[T]>>,
    z.output<ReturnType<(typeof z)[T]>> | undefined,
    unknown
> => {
    const effect = z.preprocess(
        input => (input === "" ? undefined : input),
        z.coerce[type]().optional()
    )
    // @ts-expect-error Not gonna bother perfecting the generic type here
    return effect
}

type FormState = z.input<typeof FormSchema>
const FormSchema = z.object({
    players: z
        .array(
            z.object({
                membershipId: z.string(),
                displayName: z.string().nullable(),
                bungieGlobalDisplayName: z.string().nullable(),
                bungieGlobalDisplayNameCode: z.string().nullable(),
                iconPath: z.string().nullable()
            })
        )
        .nullable(),
    activityId: zPreprocessEmptyStringAsUndefined("number"),
    versionId: zPreprocessEmptyStringAsUndefined("number"),
    completed: zPreprocessEmptyStringAsUndefined("boolean"),
    fresh: zPreprocessEmptyStringAsUndefined("boolean"),
    flawless: zPreprocessEmptyStringAsUndefined("boolean"),
    playerCount: zPreprocessEmptyStringAsUndefined("number"),
    minPlayerCount: zPreprocessEmptyStringAsUndefined("number"),
    maxPlayerCount: zPreprocessEmptyStringAsUndefined("number"),
    minDurationSeconds: zPreprocessEmptyStringAsUndefined("number"),
    maxDurationSeconds: zPreprocessEmptyStringAsUndefined("number"),
    season: zPreprocessEmptyStringAsUndefined("number"),
    minSeason: zPreprocessEmptyStringAsUndefined("number"),
    maxSeason: zPreprocessEmptyStringAsUndefined("number"),
    minDate: zPreprocessEmptyStringAsUndefined("string"),
    maxDate: zPreprocessEmptyStringAsUndefined("string")
})

const booleanOptions = [
    { value: true, label: "Yes" },
    { value: false, label: "No" }
]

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
    const player = useRaidHubResolvePlayer(destinyMembershipId)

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
                className="border-line-medium/50 flex flex-row flex-wrap gap-4 border p-4"
                onSubmit={form.handleSubmit(({ players, ...restOfData }) => {
                    onSubmit({
                        ...restOfData,
                        membershipIds: players?.length
                            ? players.map(player => player.membershipId)
                            : undefined
                    })
                })}>
                <FieldGroup fullWidth>
                    <Label>Players</Label>
                    <p
                        style={{
                            margin: 0,
                            fontSize: "0.75rem"
                        }}>
                        You may select up to 6 additional players
                    </p>
                    <FinderPlayerSearch onSelect={player => playersArray.append(player)} />
                    <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(350px,100%),1fr))] gap-x-8 gap-y-2 p-2 max-md:grid-cols-[repeat(auto-fill,minmax(min(275px,100%),1fr))]">
                        {player.data && <SinglePlayerDisplay player={player.data} />}
                        {playersArray.fields.map((field, index) => (
                            <SinglePlayerDisplay player={field} key={field.membershipId}>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={() => playersArray.remove(index)}>
                                    Remove
                                </Button>
                            </SinglePlayerDisplay>
                        ))}
                    </div>
                </FieldGroup>
                <FieldGroup>
                    <Select label="Activity" options={activityOptions} field="activityId" />
                    <Select label="Version" options={versionOptions} field="versionId" />
                </FieldGroup>
                <FieldGroup>
                    <Select label="Completed" options={booleanOptions} field="completed" />
                    <Select label="Fresh" options={booleanOptions} field="fresh" />
                    <Select label="Flawless" options={booleanOptions} field="flawless" />
                </FieldGroup>
                <FieldGroup>
                    <Select label="Player Count" options={playerCountOptions} field="playerCount" />
                    <Select
                        label="Min Player Count"
                        options={playerCountOptions}
                        field="minPlayerCount"
                    />
                    <Select
                        label="Max Player Count"
                        options={playerCountOptions}
                        field="maxPlayerCount"
                    />
                </FieldGroup>
                <FieldGroup>
                    <Input
                        label="Min Duration (seconds)"
                        type="number"
                        field="minDurationSeconds"
                    />
                    <Input
                        label="Max Duration (seconds)"
                        type="number"
                        field="maxDurationSeconds"
                    />
                </FieldGroup>
                <FieldGroup>
                    <Select label="Season" field="season" options={seasonsOptions} />
                    <Select label="Min Season" field="minSeason" options={seasonsOptions} />
                    <Select label="Max Season" field="maxSeason" options={seasonsOptions} />
                </FieldGroup>
                <FieldGroup>
                    <Input label="Min Date" type="date" field="minDate" />
                    <Input label="Max Date" type="date" field="maxDate" />
                </FieldGroup>
                <div className="flex min-w-full items-center justify-center gap-4">
                    <Button type="submit" variant="info">
                        Search
                    </Button>
                    <Button
                        style={{ flex: 1 }}
                        type="reset"
                        variant="destructive"
                        onClick={() => {
                            form.reset()
                            playersArray.remove()
                        }}>
                        Clear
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
        <div className="border-line-medium/50 flex items-center justify-start gap-[1em] border [&_button]:mr-[1em] [&_button]:ml-auto [&_button]:flex-[0]">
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
            <input type={type} className="border-line-medium/50 border p-2" {...register(field)} />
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
    return (
        <div className="flex flex-col">
            <Label>{label}</Label>
            <select className="border-line-medium/50 border p-2" {...register(field)}>
                <option value="" className="bg-black">
                    Not Selected
                </option>
                {options.map(option => (
                    <option
                        key={String(option.value)}
                        value={String(option.value)}
                        className="bg-black">
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    )
}

const Label = (props: ComponentPropsWithoutRef<"label">) => (
    <label className="mb-1 text-[14px]" {...props} />
)

const FieldGroup = ({ fullWidth, children }: { fullWidth?: boolean; children: ReactNode }) => (
    <div
        className={cn(
            "flex flex-col items-start justify-start gap-4 p-4",
            fullWidth && "min-w-full"
        )}>
        {children}
    </div>
)

const buttonVariants = {
    destructive: "bg-[rgb(160,79,79)] hover:bg-[rgb(160,79,79)]/50",
    info: "bg-status-info hover:bg-status-info/50"
}

const Button = ({
    variant,
    className,
    ...props
}: ComponentPropsWithoutRef<"button"> & { variant: keyof typeof buttonVariants }) => (
    <button
        className={cn(
            "w-full cursor-pointer rounded-[4px] border-0 px-4 py-2 text-white transition-[background-color] duration-100",
            buttonVariants[variant],
            className
        )}
        {...props}
    />
)
