/**
 * The one place a message namespace is registered. A namespace is a file
 * src/messages/<language>/<name>.json in every language; tests fail when a
 * file exists that is not listed here or a listed namespace lacks a file.
 */
export const MESSAGE_NAMESPACES = [
    "account",
    "account-api-keys",
    "account-emblems",
    "account-menu",
    "account-tags",
    "admin",
    "admin-badges",
    "admin-players",
    "admin-query",
    "admin-reporting",
    "appearance",
    "auth",
    "banners",
    "clan",
    "clans",
    "common",
    "errors",
    "footer",
    "header",
    "home",
    "leaderboards",
    "multi",
    "pgcr-blacklist",
    "pgcr-header",
    "pgcr-loadout",
    "pgcr-menu",
    "pgcr-player-panel",
    "pgcr-players",
    "pgcr-report",
    "pgcr-timeline",
    "profile",
    "profile-activity",
    "profile-errors",
    "profile-finder",
    "profile-header",
    "profile-history",
    "profile-raids",
    "profile-tags",
    "profile-teammates",
    "recently-visited",
    "search",
    "shortcuts",
    "speedrun-leaderboards"
] as const

export type MessageNamespace = (typeof MESSAGE_NAMESPACES)[number]
