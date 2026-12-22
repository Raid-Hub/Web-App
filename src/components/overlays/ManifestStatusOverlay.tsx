import Link from "next/link"
import { useEffect, useState, type ReactNode } from "react"
import { useTimeout } from "~/hooks/util/useTimeout"
import { Alert } from "~/shad/alert"

export const ManifestStatusOverlay = (
    props:
        | {
              status: "bungie-loading" | "dexie-loading"
          }
        | {
              status: "bungie-error"
              error: Error
          }
        | {
              status: "dexie-error"
              error: Error | Error[] | AggregateError
          }
) => {
    const [isErrorHidden, setIsErrorHidden] = useState(false)

    useEffect(() => {
        setIsErrorHidden(false)
    }, [props.status])

    useTimeout(
        props.status.includes("error")
            ? () => {
                  setIsErrorHidden(true)
              }
            : () => null,
        10_000,
        [props.status]
    )

    switch (props.status) {
        case "bungie-loading":
            return (
                <Overlay>
                    <div className="size-[40px] animate-spin rounded-full border-4 border-[rgba(100,100,100,0.3)] border-t-[rgb(255,100,57)]/90" />
                </Overlay>
            )
        case "dexie-loading":
            return (
                <Overlay>
                    <div className="size-[40px] animate-spin rounded-full border-4 border-[rgba(100,100,100,0.3)] border-t-[#3498db]/90" />
                </Overlay>
            )
        case "bungie-error":
            return (
                !isErrorHidden && (
                    <Overlay>
                        <Alert variant="error" className="p-3">
                            <b>Error</b>: Fail to load Bungie.net manifest:{" "}
                            <i>{props.error.message}</i>
                        </Alert>
                    </Overlay>
                )
            )
        case "dexie-error":
            return (
                !isErrorHidden && (
                    <Overlay>
                        <Alert variant="error" className="p-3">
                            <div className="mb-4">
                                <b>Error:</b> Failed to save manifest definitions:{" "}
                                {props.error instanceof AggregateError ? (
                                    <ul>
                                        {props.error.errors.slice(0, 3).map((e, idx) => (
                                            <li key={idx}>
                                                {e instanceof Error ? e.message : String(e)}
                                            </li>
                                        ))}
                                    </ul>
                                ) : Array.isArray(props.error) ? (
                                    <ul>
                                        {props.error.slice(0, 3).map((e, idx) => (
                                            <li key={idx}>{e.message}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    props.error.message
                                )}
                            </div>
                            <div>
                                Please try refreshing the page. If that does not work, please
                                contact us at{" "}
                                <Link
                                    href="https://discord.raidhub.io"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[lightblue]">
                                    discord.raidhub.io
                                </Link>
                                .
                            </div>
                        </Alert>
                    </Overlay>
                )
            )
    }
}

const Overlay = (props: { children: ReactNode }) => (
    <aside className="pointer-events-none fixed z-10 size-full">
        <div className="absolute right-[10px] bottom-[10px] flex max-w-[min(50%,300px)] justify-end">
            {props.children}
        </div>
    </aside>
)
