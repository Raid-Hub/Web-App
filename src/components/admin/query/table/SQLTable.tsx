"use client"

import Image from "next/image"
import Link from "next/link"
import { useMemo, useRef, useState } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import adminQuery from "~/messages/en/admin-query.json"
import { Button } from "~/shad/button"
import { Table, TableBody, TableHeader, TableRow } from "~/shad/table"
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
    const { t } = useTranslations("admin-query", adminQuery)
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
            <Button
                variant="outline"
                size="sm"
                className="mb-2"
                onClick={() => setIsEditing(isEditing => !isEditing)}
                type={isEditing ? "submit" : "button"}>
                {isEditing ? t("tableSave") : t("tableEdit")}
            </Button>

            <div
                ref={ref}
                className="border-line bg-panel relative w-full max-w-full rounded-md border p-4">
                <Image
                    src="/logo.png"
                    alt={t("tableLogoAlt")}
                    width={30}
                    height={30}
                    className="absolute top-3 left-3"
                />
                <h2 className="mb-3 text-center text-lg font-semibold">{title}</h2>
                <Table>
                    <TableHeader>
                        <TableRow>
                            {columnLabels.map((label, idx) => (
                                <ColumnLabel
                                    key={idx}
                                    label={label}
                                    isEditing={isEditing}
                                    setColumnFn={setColumnFn[label]}
                                />
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((row, idx) => (
                            <TableRow key={idx}>
                                {Object.values(row).map((value, i) => (
                                    <Cell
                                        key={i}
                                        value={value}
                                        Formatter={fns[columnLabels[i]] ?? ColumnFormats.string}
                                    />
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <div className="text-subtle mt-3 text-left text-xs">
                    <span>{t("tableSource")}</span>
                    <Link href="https://raidhub.io" className="text-raidhub">
                        raidhub.io
                    </Link>
                </div>
            </div>
        </form>
    )
}
