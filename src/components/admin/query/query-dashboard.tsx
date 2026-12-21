"use client"

import { useEffect, useState, type MouseEventHandler } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { useRaidHubAdminQuery } from "~/services/raidhub/hooks"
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
        <PageWrapper>
            <div className="flex items-center justify-start gap-4 p-1">
                {!!Object.keys(store).length && (
                    <select
                        className="bg-black"
                        name="Load"
                        id="selector"
                        value={selectedQueryKey ?? "-"}
                        onChange={e => setSelectedQueryKey(e.target.value)}>
                        {Object.entries(store).map(([key, { title }]) => (
                            <option key={key} label={title} value={key}>
                                {key}
                            </option>
                        ))}
                    </select>
                )}
                <input
                    type="text"
                    value={queryTitle}
                    onChange={e => setQueryTitle(e.target.value)}
                />
                <button
                    type="button"
                    onClick={handleSave(false)}
                    disabled={!selectedQueryKey || !queryText}>
                    Save
                </button>
                <button
                    type="button"
                    onClick={handleSave(true)}
                    disabled={!queryText || Object.values(store).some(v => v.title === queryTitle)}>
                    Save New
                </button>
                <button
                    type="button"
                    disabled={!selectedQueryKey || Object.values(store).length === 1}
                    onClick={handleDelete}>
                    Delete
                </button>
                {unsavedChanges && <div>Unsaved Changes</div>}
            </div>
            <form className="mb-[1.5em] w-full" onSubmit={e => e.preventDefault()}>
                <textarea
                    className="w-full resize-y rounded-[5px] bg-[rgb(26,26,26)] p-[10px] [font-family:'Courier_New',monospace] text-[18px]"
                    placeholder="Enter SQL query here"
                    rows={10}
                    cols={50}
                    spellCheck={false}
                    value={queryText}
                    onChange={e => setQueryText(e.target.value)}
                />
                <div className="flex items-center justify-start gap-4 p-1">
                    <button onClick={handleSubmit} type="submit" disabled={submitBtnsDisabled}>
                        Submit
                    </button>
                    <button
                        onClick={handleExplainSubmit}
                        type="submit"
                        disabled={submitBtnsDisabled}>
                        Explain
                    </button>
                    <button
                        onClick={mutation.reset}
                        type="reset"
                        disabled={
                            mutation.isIdle ||
                            mutation.isLoading ||
                            mutation.data?.type === "HIGH COST"
                        }>
                        Clear Results
                    </button>

                    {mutation.isLoading && (
                        <button className="bg-[rgb(160,79,79)]" type="button" onClick={cancel}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>
            <DataView title={queryTitle} mutation={mutation} />
            {mutation.data?.type === "HIGH COST" && (
                <div className="flex items-center justify-start gap-4 p-4">
                    <button
                        onClick={() =>
                            mutation.mutate({
                                query: queryText,
                                type: "SELECT",
                                ignoreCost: true
                            })
                        }>
                        Continue anyways
                    </button>
                    <button
                        className="bg-[rgb(160,79,79)]"
                        type="button"
                        onClick={() => mutation.reset()}>
                        Cancel
                    </button>
                </div>
            )}
        </PageWrapper>
    )
}
