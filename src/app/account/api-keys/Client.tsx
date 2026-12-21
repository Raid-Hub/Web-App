"use client"

import { useState } from "react"
import { ForceClientSideBungieSignIn } from "~/components/ForceClientSideBungieSignIn"
import { Button } from "~/components/ui/button"
import { Card } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { trpc } from "~/lib/trpc"

const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString() : "never")

const ApiKeys = () => {
    const utils = trpc.useUtils()
    const [name, setName] = useState("")
    const [newKey, setNewKey] = useState<string | null>(null)

    const keys = trpc.user.apiKeys.list.useQuery()
    const create = trpc.user.apiKeys.create.useMutation({
        onSuccess(issued) {
            setNewKey(issued.key)
            setName("")
            void utils.user.apiKeys.list.invalidate()
        }
    })
    const revoke = trpc.user.apiKeys.revoke.useMutation({
        onSuccess: () => utils.user.apiKeys.list.invalidate()
    })

    const active = keys.data?.filter(k => !k.revokedAt) ?? []

    return (
        <div className="mx-auto flex max-w-2xl flex-col gap-6 p-4">
            <div>
                <h1 className="text-2xl font-semibold">API keys</h1>
                <p className="text-muted-foreground text-sm">
                    Send a key in the <code>x-api-key</code> header. Keys are rate limited per
                    minute. See the{" "}
                    <a className="underline" href="https://api-docs.raidhub.io">
                        API docs
                    </a>
                    .
                </p>
            </div>

            {newKey && (
                <Card className="flex flex-col gap-2 p-4">
                    <p className="text-sm font-medium">
                        Copy your new key now. It will not be shown again.
                    </p>
                    <div className="flex gap-2">
                        <Input readOnly value={newKey} onFocus={e => e.target.select()} />
                        <Button onClick={() => void navigator.clipboard.writeText(newKey)}>
                            Copy
                        </Button>
                        <Button variant="outline" onClick={() => setNewKey(null)}>
                            Done
                        </Button>
                    </div>
                </Card>
            )}

            <Card className="p-4">
                <form
                    className="flex gap-2"
                    onSubmit={e => {
                        e.preventDefault()
                        create.mutate({ name })
                    }}>
                    <Input
                        placeholder="What is this key for?"
                        value={name}
                        maxLength={60}
                        onChange={e => setName(e.target.value)}
                    />
                    <Button type="submit" disabled={!name.trim() || create.isLoading}>
                        Create key
                    </Button>
                </form>
                {create.error && (
                    <p className="mt-2 text-sm text-red-500">{create.error.message}</p>
                )}
            </Card>

            <Card className="divide-y">
                {keys.isLoading && <p className="p-4 text-sm">Loading keys…</p>}
                {keys.error && <p className="p-4 text-sm text-red-500">Could not load keys.</p>}
                {keys.data && active.length === 0 && (
                    <p className="p-4 text-sm">You have no active keys.</p>
                )}
                {active.map(key => (
                    <div key={key.id} className="flex items-center justify-between gap-4 p-4">
                        <div className="text-sm">
                            <p className="font-mono">{key.prefix}…</p>
                            <p className="text-muted-foreground">
                                Created {formatDate(key.createdAt)} · last used{" "}
                                {formatDate(key.lastUsedAt)}
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            disabled={revoke.isLoading}
                            onClick={() => {
                                if (confirm("Revoke this key? Apps using it will stop working.")) {
                                    revoke.mutate({ keyId: key.id })
                                }
                            }}>
                            Revoke
                        </Button>
                    </div>
                ))}
            </Card>
        </div>
    )
}

export const Client = () => <ForceClientSideBungieSignIn whenSignedIn={() => <ApiKeys />} />
