"use client"

import { PostgreSQL, sql } from "@codemirror/lang-sql"
import { EditorView, basicSetup } from "codemirror"
import { useEffect, useRef } from "react"

const editorTheme = EditorView.theme(
    {
        "&": {
            backgroundColor: "var(--background)",
            color: "var(--foreground)",
            fontSize: "14px",
            minHeight: "16rem",
            maxHeight: "32rem"
        },
        "&.cm-focused": { outline: "none" },
        ".cm-scroller": { fontFamily: "var(--font-mono, ui-monospace, monospace)" },
        ".cm-gutters": {
            backgroundColor: "var(--panel)",
            color: "var(--subtle)",
            border: "none"
        },
        ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "var(--raise)" },
        ".cm-tooltip": {
            backgroundColor: "var(--panel)",
            border: "1px solid var(--line-strong)",
            color: "var(--foreground)"
        },
        ".cm-tooltip-autocomplete ul li[aria-selected]": {
            backgroundColor: "var(--accent)",
            color: "var(--foreground)"
        },
        ".cm-cursor": { borderLeftColor: "var(--foreground)" },
        ".cm-selectionBackground": { backgroundColor: "var(--accent) !important" },
        "&.cm-focused .cm-selectionBackground": {
            backgroundColor: "var(--ring) !important"
        }
    },
    { dark: true }
)

export default function SqlEditor({
    value,
    onChange,
    label
}: {
    value: string
    onChange: (value: string) => void
    label: string
}) {
    const hostRef = useRef<HTMLDivElement>(null)
    const viewRef = useRef<EditorView | null>(null)
    const onChangeRef = useRef(onChange)
    onChangeRef.current = onChange

    useEffect(() => {
        if (!hostRef.current) return

        const view = new EditorView({
            parent: hostRef.current,
            doc: value,
            extensions: [
                basicSetup,
                sql({ dialect: PostgreSQL }),
                editorTheme,
                EditorView.lineWrapping,
                EditorView.contentAttributes.of({ "aria-label": label }),
                EditorView.updateListener.of(update => {
                    if (update.docChanged) onChangeRef.current(update.state.doc.toString())
                })
            ]
        })
        viewRef.current = view

        return () => {
            view.destroy()
            viewRef.current = null
        }
        // The document is seeded once; later external changes go through the effect below.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        const view = viewRef.current
        if (!view || view.state.doc.toString() === value) return
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
    }, [value])

    return <div ref={hostRef} className="border-input w-full overflow-hidden rounded-md border" />
}
