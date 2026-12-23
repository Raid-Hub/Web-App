/** The part of a Bungie linked profile that decides which account a player uses now. */
export type LinkedAccount = {
    membershipId: string
    membershipType: number
    dateLastPlayed: string
    /** Empty for an account that cross save replaced, which nobody can play on any more. */
    applicableMembershipTypes: readonly number[]
}

export class LinkedAccounts {
    /** The playable account used more recently than the viewed one, if there is one. */
    static newerThan<T extends LinkedAccount>(
        accounts: readonly T[] | undefined,
        viewedId: string
    ): T | null {
        const viewed = accounts?.find(a => a.membershipId === viewedId)
        if (!accounts || !viewed) return null

        let newer: T | null = null
        for (const account of accounts) {
            if (
                account.applicableMembershipTypes.length > 0 &&
                Date.parse(account.dateLastPlayed) > Date.parse((newer ?? viewed).dateLastPlayed)
            ) {
                newer = account
            }
        }
        return newer
    }

    /**
     * Accounts whose raid history belongs on the viewed profile. The current account carries the
     * older ones so switching platforms loses nothing; an older account shows only its own.
     */
    static historyIds(accounts: readonly LinkedAccount[] | undefined, viewedId: string): string[] {
        if (!accounts || LinkedAccounts.newerThan(accounts, viewedId)) return [viewedId]

        return [...new Set([viewedId, ...accounts.map(a => a.membershipId)])]
    }
}
