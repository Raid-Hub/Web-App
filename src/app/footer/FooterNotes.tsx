"use client"

import Link from "next/link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import footer from "~/messages/en/footer.json"
import { FooterStatus } from "./FooterStatus"

export const FooterNotes = (props: { version: string; year: number }) => {
    const { t, rich } = useTranslations("footer", footer)

    return (
        <div className="border-line text-subtle mt-12 flex flex-col gap-x-16 gap-y-5 border-t pt-6 text-[0.8125rem] lg:flex-row lg:justify-between">
            <div className="flex shrink-0 flex-col gap-2">
                <p>
                    © {props.year} RaidHub <span className="ml-1">{props.version}</span>
                </p>
                <FooterStatus />
            </div>
            <div className="flex max-w-xl flex-col gap-2 lg:text-right">
                <p>{t("disclaimer")}</p>
                <p>
                    {rich("developedBy", {
                        author: (
                            <Link
                                href="/newo"
                                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring font-semibold transition-colors outline-none focus-visible:ring-2">
                                Newo
                            </Link>
                        )
                    })}
                </p>
            </div>
        </div>
    )
}
