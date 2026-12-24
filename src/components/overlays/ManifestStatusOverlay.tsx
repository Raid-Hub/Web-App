import { useEffect, useState, type ReactNode } from "react"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useTimeout } from "~/hooks/util/useTimeout"
import banners from "~/messages/en/banners.json"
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
    const { t, rich } = useTranslations("banners", banners)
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
                    <div className="border-line-strong border-t-foreground size-[40px] animate-spin rounded-full border-4" />
                </Overlay>
            )
        case "dexie-loading":
            return (
                <Overlay>
                    <div className="border-line-strong border-t-foreground size-[40px] animate-spin rounded-full border-4" />
                </Overlay>
            )
        case "bungie-error":
            return (
                !isErrorHidden && (
                    <Overlay>
                        <Alert variant="error" className="block">
                            <b>{t("manifestStatus.errorLabel")}</b>:{" "}
                            {t("manifestStatus.bungieFailed")} <i>{props.error.message}</i>
                        </Alert>
                    </Overlay>
                )
            )
        case "dexie-error":
            return (
                !isErrorHidden && (
                    <Overlay>
                        <Alert variant="error" className="block">
                            <div className="mb-4">
                                <b>{t("manifestStatus.errorLabel")}:</b>{" "}
                                {t("manifestStatus.saveFailed")}{" "}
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
                                {rich("manifestStatus.contact", {
                                    link: (
                                        <Link
                                            href="https://discord.raidhub.io"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-hyperlink">
                                            discord.raidhub.io
                                        </Link>
                                    )
                                })}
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
