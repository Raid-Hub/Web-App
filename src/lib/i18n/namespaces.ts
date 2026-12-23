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
    "common",
    "errors",
    "footer",
    "header",
    "home",
    "recently-visited",
    "search",
    "shortcuts"
] as const

export type MessageNamespace = (typeof MESSAGE_NAMESPACES)[number]
