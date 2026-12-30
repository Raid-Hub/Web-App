import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

type InstanceOverrides = Partial<Omit<RaidHubInstanceForPlayer, "player">> & {
    player?: Partial<RaidHubInstanceForPlayer["player"]>
}

let nextInstanceId = 1

export class InstanceFactory {
    static forPlayer(overrides: InstanceOverrides = {}): RaidHubInstanceForPlayer {
        const { player, ...instance } = overrides
        return {
            instanceId: String(nextInstanceId++),
            activityId: 1,
            versionId: 1,
            completed: true,
            duration: 600,
            dateStarted: "2024-01-10T10:00:00.000Z",
            dateCompleted: "2024-01-10T10:10:00.000Z",
            isContest: false,
            skullHashes: [],
            ...instance,
            player: { completed: true, ...player }
        } as RaidHubInstanceForPlayer
    }
}
