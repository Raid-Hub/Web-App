import { z } from "zod"
import { getBungieDisplayName } from "~/lib/destiny"
import { resolveConfirmedSpeedrunIdentities } from "~/lib/speedrun/speedrun-com-mappings"
import {
    fetchRaidHubPlayersBasic,
    playersBasicByMembershipId
} from "~/services/raidhub/fetchPlayersBasic"
import { publicProcedure } from "../.."

export const getDestinyPlayers = publicProcedure
    .input(
        z.object({
            // Full boards are unpaginated; the largest has about 150 players
            playerIds: z.array(z.string().regex(/^[a-z0-9]{1,16}$/)).max(500)
        })
    )
    .query(async ({ input, ctx }) => {
        const playerIds = [...new Set(input.playerIds)]
        if (!playerIds.length) return []

        const accounts = await ctx.prisma.account.findMany({
            where: {
                provider: "speedrun",
                speedrunLeaderboardConfirmed: true,
                providerAccountId: { in: playerIds }
            },
            select: {
                providerAccountId: true,
                displayName: true,
                user: {
                    select: {
                        profiles: {
                            where: { isPrimary: true },
                            select: { destinyMembershipId: true }
                        }
                    }
                }
            }
        })
        const usernames = [...new Set(accounts.flatMap(account => account.displayName ?? []))]
        const claimedUsernames = usernames.length
            ? await ctx.prisma.account.findMany({
                  where: {
                      provider: "speedrun",
                      displayName: { in: usernames }
                  },
                  select: { displayName: true }
              })
            : []

        const linkedIdentities = accounts.flatMap(account => {
            const primaryProfiles = account.user.profiles
            if (!account.displayName || primaryProfiles.length !== 1) return []
            return [
                {
                    speedrunPlayerId: account.providerAccountId,
                    username: account.displayName,
                    destinyMembershipId: primaryProfiles[0].destinyMembershipId
                }
            ]
        })
        const identities = resolveConfirmedSpeedrunIdentities(
            playerIds,
            linkedIdentities,
            claimedUsernames.flatMap(account => account.displayName ?? [])
        )
        const membershipIds = [...new Set(identities.values())]
        const playerBatches = await Promise.all(
            Array.from({ length: Math.ceil(membershipIds.length / 12) }, (_, index) =>
                fetchRaidHubPlayersBasic(membershipIds.slice(index * 12, index * 12 + 12))
            )
        )
        const playersByMembershipId = playersBasicByMembershipId(playerBatches.flat())

        return [...identities].flatMap(([speedrunPlayerId, destinyMembershipId]) => {
            const player = playersByMembershipId.get(destinyMembershipId)
            return player
                ? [
                      {
                          speedrunPlayerId,
                          displayName: getBungieDisplayName(player, { excludeCode: true }),
                          iconPath: player.iconPath,
                          destinyMembershipId
                      }
                  ]
                : []
        })
    })
