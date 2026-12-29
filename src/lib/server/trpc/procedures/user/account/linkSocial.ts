import { TRPCError } from "@trpc/server"
import { z } from "zod"
import { SOCIAL_PROVIDERS, SocialLinks } from "~/lib/profile/SocialLinks"
import { ProfileCache } from "~/lib/server/profiles/ProfileCache"
import { YouTubeChannels } from "~/lib/server/profiles/YouTubeChannels"
import { protectedProcedure } from "../../.."

export const linkSocial = protectedProcedure
    .input(z.object({ provider: z.enum(SOCIAL_PROVIDERS), input: z.string().max(200) }))
    .mutation(async ({ input: { provider, input }, ctx }) => {
        const parsed = SocialLinks.parse(provider, input)
        if (!parsed.ok) {
            throw new TRPCError({ code: "BAD_REQUEST", message: parsed.reason })
        }

        const ownerId = ctx.session.user.id
        const displayName =
            parsed.displayName ?? (await new YouTubeChannels().name(parsed.youtubeChannelId))
        if (displayName === null) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "channelNotFound" })
        }
        const link = { displayName, url: parsed.url }
        await ctx.prisma.socialLink.upsert({
            where: { ownerId_provider: { ownerId, provider } },
            create: { ownerId, provider, ...link },
            update: link
        })
        await ProfileCache.invalidateOwnedBy(ctx.prisma, ownerId)
    })
