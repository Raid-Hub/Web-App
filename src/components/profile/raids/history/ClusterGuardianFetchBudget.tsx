"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

const MAX_CONCURRENT_INSTANCE_FETCHES = 3

type BudgetRequest = { onGranted: () => void }

export class ClusterGuardianFetchBudget {
    private readonly held = new Set<BudgetRequest>()
    private readonly waiting: BudgetRequest[] = []

    constructor(private readonly limit = MAX_CONCURRENT_INSTANCE_FETCHES) {}

    /**
     * Calls onGranted once a slot is free (synchronously when one already is).
     * The returned function gives the slot back, or leaves the queue; calling it again does nothing.
     */
    request(onGranted: () => void): () => void {
        const entry: BudgetRequest = { onGranted }
        if (this.held.size < this.limit) {
            this.held.add(entry)
            onGranted()
        } else {
            this.waiting.push(entry)
        }

        return () => {
            const queued = this.waiting.indexOf(entry)
            if (queued !== -1) {
                this.waiting.splice(queued, 1)
                return
            }
            if (!this.held.delete(entry)) {
                return
            }
            const next = this.waiting.shift()
            if (next) {
                this.held.add(next)
                next.onGranted()
            }
        }
    }
}

const ClusterGuardianFetchBudgetContext = createContext<ClusterGuardianFetchBudget | null>(null)

export function ClusterGuardianFetchBudgetProvider({ children }: { children: ReactNode }) {
    const [budget] = useState(() => new ClusterGuardianFetchBudget())

    return (
        <ClusterGuardianFetchBudgetContext.Provider value={budget}>
            {children}
        </ClusterGuardianFetchBudgetContext.Provider>
    )
}

export function useClusterGuardianFetchBudget() {
    return useContext(ClusterGuardianFetchBudgetContext)
}
