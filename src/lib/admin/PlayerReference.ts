/** What an admin typed or pasted into the player picker. */
export type PlayerReference =
    | { kind: "destiny"; membershipId: string }
    | { kind: "bungie"; membershipId: string }
    | { kind: "vanity"; vanity: string }
    | { kind: "name" }

const DESTINY_ID = /^4611686\d{12}$/
const NUMERIC_ID = /^\d{1,19}$/

export class PlayerReferences {
    static parse(input: string): PlayerReference {
        const text = input.trim()
        if (NUMERIC_ID.test(text)) return PlayerReferences.id(text)

        const link = /^(?:https?:\/\/)?(?:www\.)?raidhub\.io\/([^?#]+)/i.exec(text)
        if (!link) return { kind: "name" }

        const [first, second] = link[1].split("/").filter(Boolean)
        if (first === "profile" && second && NUMERIC_ID.test(second)) {
            return PlayerReferences.id(second)
        }
        const vanity = first === "user" ? second : first && !second ? first : undefined
        return vanity && /^[a-z0-9]+$/i.test(vanity)
            ? { kind: "vanity", vanity: vanity.toLowerCase() }
            : { kind: "name" }
    }

    private static id(membershipId: string): PlayerReference {
        return { kind: DESTINY_ID.test(membershipId) ? "destiny" : "bungie", membershipId }
    }
}
