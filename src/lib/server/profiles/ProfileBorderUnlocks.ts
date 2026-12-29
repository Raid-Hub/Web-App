import { type ProfileBorderId, type ProfileBorders } from "~/lib/profile/ProfileBorders"
import { type PlayerHistoryCatalog } from "./PlayerHistoryCatalog"

export interface BorderUnlockReader {
    forPlayer(membershipId: string, bearerToken?: string): Promise<ProfileBorderId[]>
}

/** Which borders a player has earned, read from their RaidHub clears at the moment of asking. */
export class ProfileBorderUnlocks implements BorderUnlockReader {
    constructor(
        private readonly history: PlayerHistoryCatalog,
        private readonly borders: ProfileBorders
    ) {}

    async forPlayer(membershipId: string, bearerToken?: string) {
        return this.borders.unlocked(await this.history.all(membershipId, bearerToken))
    }
}
