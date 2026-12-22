"use client"

import Link from "next/link"
import { memo, useState } from "react"
import Checkmark from "~/components/icons/Checkmark"
import Xmark from "~/components/icons/Xmark"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useSeasons } from "~/hooks/dexie"
import { toCustomDateTimeString } from "~/lib/presentation/dates"
import { type RaidHubInstanceWithPlayers } from "~/services/raidhub/types"
import { Button } from "~/shad/button"
import { Checkbox } from "~/shad/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"
import { MultiConfirmationModal } from "./MultiConfirmationModal"

export const InstanceTable = (props: { instances: readonly RaidHubInstanceWithPlayers[] }) => {
    const [selectedInstances, setSelectedInstances] = useState<Array<string>>([])
    const [isSelectAll, setIsSelectAll] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)

    return (
        <>
            <Button
                disabled={!selectedInstances.length}
                className="mb-2"
                onClick={() => setIsModalOpen(true)}>
                Create multi-view for {selectedInstances.length} instances
            </Button>
            <MultiConfirmationModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                instances={selectedInstances}
            />
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>
                            <Checkbox
                                checked={isSelectAll}
                                onCheckedChange={() => {
                                    setIsSelectAll(prev => {
                                        if (prev) {
                                            setSelectedInstances([])
                                        } else {
                                            const allInstanceIds = props.instances.map(
                                                instance => instance.instanceId
                                            )
                                            setSelectedInstances(allInstanceIds)
                                        }
                                        return !prev
                                    })
                                }}
                            />
                        </TableHead>
                        <TableHead>Instance ID</TableHead>
                        <TableHead>Complete</TableHead>
                        <TableHead>Activity</TableHead>
                        <TableHead>Date Completed</TableHead>
                        <TableHead>Season</TableHead>
                        <TableHead>Attributes</TableHead>
                        <TableHead>Players</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {props.instances.map(instance => (
                        <InstanceTableRow
                            key={instance.instanceId}
                            instance={instance}
                            isSelected={selectedInstances.includes(instance.instanceId)}
                            setIsSelected={id => {
                                const newSelectedInstances = [...selectedInstances]
                                if (newSelectedInstances.includes(id)) {
                                    newSelectedInstances.splice(newSelectedInstances.indexOf(id), 1)
                                } else {
                                    newSelectedInstances.push(id)
                                }
                                setSelectedInstances(newSelectedInstances)
                            }}
                        />
                    ))}
                </TableBody>
            </Table>
        </>
    )
}

const useAtttributes = (instance: RaidHubInstanceWithPlayers) => {
    const attributes: string[] = []
    if (instance.flawless) {
        attributes.push("Flawless")
    }
    if (instance.fresh) {
        attributes.push("Fresh")
    }
    if (instance.completed) {
        if (instance.playerCount === 1) {
            attributes.push("Solo")
        } else if (instance.playerCount === 2) {
            attributes.push("Duo")
        } else if (instance.playerCount === 3) {
            attributes.push("Trio")
        }
    }

    return attributes
}

const InstanceTableRow = memo(
    ({
        instance,
        isSelected,
        setIsSelected
    }: {
        instance: RaidHubInstanceWithPlayers
        isSelected: boolean
        setIsSelected: (id: string) => void
    }) => {
        const { getActivityString, getVersionString } = useRaidHubManifest()
        const { locale } = useLocale()
        const seasons = useSeasons()
        const seasonName = seasons?.[instance.season - 1]?.displayProperties.name

        const attrs = useAtttributes(instance)

        return (
            <TableRow>
                <TableCell>
                    <Checkbox
                        onCheckedChange={() => setIsSelected(instance.instanceId)}
                        checked={isSelected}
                    />
                </TableCell>

                <TableCell>
                    <Link href={`/pgcr/${instance.instanceId}`}>{instance.instanceId}</Link>
                </TableCell>
                <TableCell>
                    {instance.completed ? <Checkmark sx={20} /> : <Xmark sx={20} />}
                </TableCell>
                <TableCell>
                    {`${getActivityString(instance.activityId)}: ${getVersionString(
                        instance.versionId
                    )}`}{" "}
                </TableCell>
                <TableCell>
                    {toCustomDateTimeString(new Date(instance.dateCompleted), locale)}
                </TableCell>
                <TableCell>{seasonName ?? "Loading..."}</TableCell>
                <TableCell>
                    {attrs.map(attribute => (
                        <div key={attribute}>{attribute}</div>
                    ))}
                </TableCell>
                <TableCell>
                    {instance.players
                        .slice(0, 10)
                        .map(player => player.bungieGlobalDisplayName ?? player.displayName)
                        .join(", ")}
                </TableCell>
            </TableRow>
        )
    }
)
InstanceTableRow.displayName = "InstanceTableRow"
