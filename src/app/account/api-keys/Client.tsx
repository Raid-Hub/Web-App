"use client"

import { useState } from "react"
import { ForceClientSideBungieSignIn } from "~/components/ForceClientSideBungieSignIn"
import { Button } from "~/components/ui/button"
import { Card } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { trpc } from "~/lib/trpc"

const MAX_ACTIVE_KEYS = 3
const API_HOST = "https://api.raidhub.io"

const formatDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString() : "Never")

const NewKeyCard = ({ apiKey, onDone }: { apiKey: string; onDone: () => void }) => {
    const [copied, setCopied] = useState(false)
    const example = `curl -H "x-api-key: ${apiKey}" ${API_HOST}/status`

    return (
        <Card className="flex flex-col gap-3 p-4">
            <p className="text-sm font-medium">
                Copy your new key now. It will not be shown again.
            </p>
            <div className="flex gap-2">
                <Input readOnly value={apiKey} onFocus={e => e.target.select()} />
                <Button
                    onClick={() => {
                        void navigator.clipboard.writeText(apiKey).then(() => setCopied(true))
                    }}>
                    {copied ? "Copied" : "Copy"}
                </Button>
            </div>
            <div>
                <p className="text-muted-foreground mb-1 text-xs">Try it</p>
                <pre className="bg-muted overflow-x-auto rounded p-2 font-mono text-xs">
                    {example}
                </pre>
            </div>
            <Button className="self-start" variant="outline" onClick={onDone}>
                I&apos;ve saved it
            </Button>
        </Card>
    )
}

const ApiKeys = () => {
    const utils = trpc.useUtils()
    const [name, setName] = useState("")
    const [newKey, setNewKey] = useState<string | null>(null)
    const [confirmingId, setConfirmingId] = useState<string | null>(null)

    const keys = trpc.user.apiKeys.list.useQuery()
    const create = trpc.user.apiKeys.create.useMutation({
        onSuccess(issued) {
            setNewKey(issued.key)
            setName("")
            void utils.user.apiKeys.list.invalidate()
        }
    })
    const revoke = trpc.user.apiKeys.revoke.useMutation({
        onSuccess() {
            setConfirmingId(null)
            create.reset()
            return utils.user.apiKeys.list.invalidate()
        }
    })

    const active = keys.data?.filter(k => !k.revokedAt) ?? []
    const atLimit = active.length >= MAX_ACTIVE_KEYS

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

            {newKey && <NewKeyCard apiKey={newKey} onDone={() => setNewKey(null)} />}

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
                        disabled={atLimit}
                        onChange={e => {
                            setName(e.target.value)
                            if (create.error) create.reset()
                        }}
                    />
                    <Button type="submit" disabled={!name.trim() || create.isLoading || atLimit}>
                        Create key
                    </Button>
                </form>
                {atLimit && (
                    <p className="text-muted-foreground mt-2 text-sm">
                        You are using all {MAX_ACTIVE_KEYS} keys. Revoke one to create another.
                    </p>
                )}
                {create.error && (
                    <p className="mt-2 text-sm text-red-500">{create.error.message}</p>
                )}
            </Card>

            <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-semibold">Your keys</h2>
                {keys.data && (
                    <p className="text-muted-foreground text-sm">
                        {active.length} of {MAX_ACTIVE_KEYS} used
                    </p>
                )}
            </div>

            <Card className="divide-y">
                {keys.isLoading && <p className="p-4 text-sm">Loading keys…</p>}
                {keys.error && <p className="p-4 text-sm text-red-500">Could not load keys.</p>}
                {keys.data && active.length === 0 && (
                    <p className="p-4 text-sm">No keys yet. Name one above to get started.</p>
                )}
                {active.map(key => (
                    <div key={key.id} className="flex items-center justify-between gap-4 p-4">
                        <div className="min-w-0 text-sm">
                            <p className="truncate font-medium">{key.name ?? "Unnamed key"}</p>
                            <p className="text-muted-foreground font-mono">{key.prefix}…</p>
                            <p className="text-muted-foreground">
                                Created {formatDate(key.createdAt)} · Last used{" "}
                                {formatDate(key.lastUsedAt)}
                            </p>
                        </div>
                        {confirmingId === key.id ? (
                            <div className="flex shrink-0 flex-col items-end gap-2">
                                <p className="text-xs">Apps using this key will stop working.</p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="destructive"
                                        disabled={revoke.isLoading}
                                        onClick={() => revoke.mutate({ keyId: key.id })}>
                                        Revoke key
                                    </Button>
                                    <Button variant="outline" onClick={() => setConfirmingId(null)}>
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <Button variant="outline" onClick={() => setConfirmingId(key.id)}>
                                Revoke
                            </Button>
                        )}
                    </div>
                ))}
            </Card>
        </div>
    )
}

export const Client = () => <ForceClientSideBungieSignIn whenSignedIn={() => <ApiKeys />} />
