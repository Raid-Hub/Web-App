"use client"

import Image from "next/image"
import Link from "next/link"
import { useMemo, useRef, useState } from "react"
import { Table } from "~/components/Table"
import { Cell } from "./Cell"
import { ColumnLabel } from "./ColumnLabel"
import { ColumnFormats } from "./formats"

export function SQLTable<T extends string[]>({
    title,
    columnLabels,
    rows
}: {
    title: string
    columnLabels: T
    rows: readonly Record<T[number], unknown>[]
}) {
    const ref = useRef<HTMLDivElement>(null)
    const [isEditing, setIsEditing] = useState(false)
    const [fns, setFns] = useState<
        Record<string, (typeof ColumnFormats)[keyof typeof ColumnFormats]>
    >({})

    const setColumnFn = useMemo(() => {
        return Object.fromEntries(
            columnLabels.map(label => [
                label,
                (label: string, fn: (typeof ColumnFormats)[keyof typeof ColumnFormats]) =>
                    setFns(fns => ({ ...fns, [label]: fn }))
            ])
        )
    }, [columnLabels, setFns])

    return (
        <form onSubmit={e => e.preventDefault()}>
            <button
                onClick={() => setIsEditing(isEditing => !isEditing)}
                type={isEditing ? "submit" : "button"}>
                {isEditing ? "Save" : "Edit"}
            </button>

            <div
                ref={ref}
                className="border-line-dark/60 relative w-max max-w-full overflow-auto border bg-[linear-gradient(78deg,rgba(1,0,17,1)_0%,rgba(1,0,17,1)_25%,rgb(19,1,10)_48%,rgba(1,0,17,1)_91%,rgba(19,3,1,1)_100%)] p-[2em]">
                <Image
                    src="/logo.png"
                    alt="logo"
                    width={30}
                    height={30}
                    style={{ position: "absolute", top: 10, left: 10 }}
                />
                <h2 style={{ textAlign: "center", marginTop: 0 }}>{title}</h2>
                <div>
                    <Table centered>
                        <thead>
                            <tr>
                                {columnLabels.map((label, idx) => (
                                    <ColumnLabel
                                        key={idx}
                                        label={label}
                                        isEditing={isEditing}
                                        setColumnFn={setColumnFn[label]}
                                    />
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, idx) => (
                                <tr key={idx}>
                                    {Object.values(row).map((value, i) => (
                                        <Cell
                                            key={i}
                                            value={value}
                                            Formatter={fns[columnLabels[i]] ?? ColumnFormats.string}
                                        />
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                    <div className="[&_a]:text-fg-orange mt-[1em] text-left text-[0.8em] italic [&_a]:tracking-[0.04em]">
                        <span>Source: </span>
                        <Link href="https://raidhub.io">raidhub.io</Link>
                    </div>
                </div>
            </div>
        </form>
    )
}
