import { z } from "zod"
import { Base64Url } from "./Base64Url"

const membershipIds = z.array(z.union([z.string(), z.number()]).transform(String)).default([])

const claimsSchema = z.object({
    sub: z.string().min(1),
    role: z.string().default("USER"),
    bungieMembershipIds: membershipIds,
    destinyMembershipIds: membershipIds
})

export type AccessTokenClaims = z.infer<typeof claimsSchema>

export class AccessTokenClaimsReader {
    /**
     * Reads the payload without verifying the signature. The token came straight from the auth
     * service's token endpoint over TLS and is only used here for display and routing; the API
     * verifies every token it receives against the JWKS.
     */
    static read(jwt: string): AccessTokenClaims | null {
        const payload = jwt.split(".")[1]
        if (!payload) return null
        try {
            const parsed = claimsSchema.safeParse(
                JSON.parse(new TextDecoder().decode(Base64Url.decode(payload)))
            )
            return parsed.success ? parsed.data : null
        } catch {
            return null
        }
    }
}
