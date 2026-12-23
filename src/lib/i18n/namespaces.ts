/**
 * The one place a message namespace is registered. A namespace is a file
 * src/messages/<language>/<name>.json in every language; tests fail when a
 * file exists that is not listed here or a listed namespace lacks a file.
 */
export const MESSAGE_NAMESPACES = [
    "account-menu",
    "appearance",
    "banners",
    "common",
    "errors",
    "footer",
    "header",
    "home",
    "multi",
    "pgcr-blacklist",
    "pgcr-header",
    "pgcr-loadout",
    "pgcr-menu",
    "pgcr-player-panel",
    "pgcr-players",
    "pgcr-report",
    "pgcr-timeline",
    "recently-visited",
    "search",
    "shortcuts"
] as const

export type MessageNamespace = (typeof MESSAGE_NAMESPACES)[number]
