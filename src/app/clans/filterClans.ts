type SearchableClan = {
    clan: {
        name: string
        callSign: string
    }
}

export function filterClans<T extends SearchableClan>(clans: readonly T[], query: string): T[] {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) return [...clans]

    return clans.filter(
        ({ clan }) =>
            clan.name.toLowerCase().includes(normalizedQuery) ||
            clan.callSign.toLowerCase().includes(normalizedQuery)
    )
}
