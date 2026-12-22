"use client"

import { useEffect, useState, type MouseEventHandler } from "react"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { useRaidHubAdminQuery } from "~/services/raidhub/hooks"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"
import { PageHeader } from "~/shad/page-header"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"
import { Textarea } from "~/shad/textarea"
import { DataView } from "./query-data-view"

const defaultValue = {}

export function QueryDashboard() {
    const [queryText, setQueryText] = useState("SELECT 1")
    const [queryTitle, setQueryTitle] = useState("My Table")
    const [selectedQueryKey, setSelectedQueryKey] = useState<string | null>(null)
    const [store, setStore] = useLocalStorage<
        Record<
            string,
            {
                title: string
                query: string
            }
        >
    >("admin-queries", defaultValue)

    const { cancel, mutation } = useRaidHubAdminQuery()

    const handleSubmit: MouseEventHandler<HTMLButtonElement> = event => {
        event.preventDefault()
        mutation.mutate({ query: queryText, type: "SELECT" })
    }

    const handleExplainSubmit: MouseEventHandler<HTMLButtonElement> = event => {
        event.preventDefault()
        mutation.mutate({ query: queryText, type: "EXPLAIN" })
    }

    const handleSave =
        (saveNew: boolean): MouseEventHandler<HTMLButtonElement> =>
        () => {
            if (saveNew) {
                const newKey = crypto.getRandomValues(new Uint32Array(1))[0].toString(16)
                setSelectedQueryKey(newKey)
                setStore({
                    ...store,
                    [newKey]: {
                        title: queryTitle,
                        query: queryText
                    }
                })
            } else {
                if (!selectedQueryKey) return
                setStore({
                    ...store,
                    [selectedQueryKey]: {
                        title: queryTitle,
                        query: queryText
                    }
                })
            }
        }

    const handleDelete: MouseEventHandler<HTMLButtonElement> = () => {
        if (!selectedQueryKey) return
        delete store[selectedQueryKey]
        setStore(store)
        setSelectedQueryKey(Object.keys(store)[0] ?? null)
    }

    useEffect(() => {
        const key = selectedQueryKey ?? Object.keys(store)[0]
        if (!key) return

        const query = store[key]

        if (query) {
            setSelectedQueryKey(key)
            setQueryTitle(query.title)
            setQueryText(query.query)
        }
    }, [selectedQueryKey, setQueryText, store])

    const submitBtnsDisabled = mutation.data?.type === "HIGH COST" || mutation.isLoading

    const unsavedChanges = !selectedQueryKey || store[selectedQueryKey].query !== queryText

    return (
        <>
            <PageHeader
                label="Admin"
                title="Query Tool"
                description="Run read-only SQL against the RaidHub database."
            />
            <div className="mb-4 flex flex-wrap items-center gap-2">
                {!!Object.keys(store).length && (
                    <Select
                        value={selectedQueryKey ?? undefined}
                        onValueChange={setSelectedQueryKey}>
                        <SelectTrigger id="selector" size="sm" aria-label="Load">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(store).map(([key, { title }]) => (
                                <SelectItem key={key} value={key}>
                                    {title}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
                <Input
                    type="text"
                    className="h-8 w-56"
                    value={queryTitle}
                    onChange={e => setQueryTitle(e.target.value)}
                />
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSave(false)}
                    disabled={!selectedQueryKey || !queryText}>
                    Save
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSave(true)}
                    disabled={!queryText || Object.values(store).some(v => v.title === queryTitle)}>
                    Save New
                </Button>
                <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={!selectedQueryKey || Object.values(store).length === 1}
                    onClick={handleDelete}>
                    Delete
                </Button>
                {unsavedChanges && (
                    <div className="text-muted-foreground text-sm">Unsaved Changes</div>
                )}
            </div>
            <form className="mb-6 w-full" onSubmit={e => e.preventDefault()}>
                <Textarea
                    className="field-sizing-fixed min-h-64 resize-y font-mono"
                    placeholder="Enter SQL query here"
                    rows={10}
                    cols={50}
                    spellCheck={false}
                    value={queryText}
                    onChange={e => setQueryText(e.target.value)}
                />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        type="submit"
                        disabled={submitBtnsDisabled}>
                        Submit
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExplainSubmit}
                        type="submit"
                        disabled={submitBtnsDisabled}>
                        Explain
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={mutation.reset}
                        type="reset"
                        disabled={
                            mutation.isIdle ||
                            mutation.isLoading ||
                            mutation.data?.type === "HIGH COST"
                        }>
                        Clear Results
                    </Button>

                    {mutation.isLoading && (
                        <Button variant="destructive" size="sm" type="button" onClick={cancel}>
                            Cancel
                        </Button>
                    )}
                </div>
            </form>
            <DataView title={queryTitle} mutation={mutation} />
            {mutation.data?.type === "HIGH COST" && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button
                        size="sm"
                        onClick={() =>
                            mutation.mutate({
                                query: queryText,
                                type: "SELECT",
                                ignoreCost: true
                            })
                        }>
                        Continue anyways
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        type="button"
                        onClick={() => mutation.reset()}>
                        Cancel
                    </Button>
                </div>
            )}
        </>
    )
}
