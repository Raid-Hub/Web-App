import "server-only"

import { createHeaders, fetchRaidHub } from "./common"

export type DeveloperKey = {
    id: string
    name: string | null
    prefix: string
    createdAt: string
    lastUsedAt: string | null
    revokedAt: string | null
}

export type IssuedDeveloperKey = DeveloperKey & { key: string }

/** Calls the RaidHub API's self-serve key endpoints on behalf of one signed-in user. */
export class DeveloperKeysClient {
    constructor(private readonly userToken: string) {}

    private request<R>(path: string, method: "GET" | "POST" | "DELETE", body?: unknown) {
        return fetchRaidHub<R>(new URL(path, process.env.RAIDHUB_API_URL), {
            method,
            headers: createHeaders({
                Authorization: `Bearer ${this.userToken}`,
                ...(body ? { "Content-Type": "application/json" } : {})
            }),
            body: body ? JSON.stringify(body) : undefined,
            cache: "no-store"
        }).then(res => res.response)
    }

    async list() {
        return (await this.request<{ keys: DeveloperKey[] }>("/developer/keys", "GET")).keys
    }

    create(name: string) {
        return this.request<IssuedDeveloperKey>("/developer/keys", "POST", { name })
    }

    revoke(keyId: string) {
        return this.request<{ revoked: true }>(`/developer/keys/${keyId}`, "DELETE")
    }
}
