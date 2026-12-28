"use client"

import { AnimatePresence, m } from "framer-motion"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import banners from "~/messages/en/banners.json"
import { Button } from "~/shad/button"

export const DonationBanner = () => {
    const { t, rich } = useTranslations("banners", banners)
    const [isMounted, setIsMounted] = useState(false)
    useEffect(() => setIsMounted(true), [])

    const [kofiBannerDismissDate, setKofiBannerDismissDate] = useLocalStorage<string | null>(
        "kofiBannerDismissDate",
        null
    )
    const [kofiBannerNotShown, setKofiBannerNotShown] = useLocalStorage<number>(
        "kofiBannerNotShown",
        0
    )

    // Show the banner every month
    const oneMonthAgo = useMemo(() => {
        const d = new Date()
        d.setUTCMonth(d.getUTCMonth() - 1)
        return d
    }, [])

    const shouldShowBanner =
        isMounted &&
        kofiBannerNotShown > 25 &&
        (kofiBannerDismissDate === null || new Date(kofiBannerDismissDate) < oneMonthAgo)

    useEffect(() => {
        setKofiBannerNotShown(old => old + 1)
    }, [setKofiBannerNotShown, shouldShowBanner])

    return (
        <AnimatePresence>
            {shouldShowBanner && (
                <m.div
                    className="bg-panel border-line text-foreground border p-4 text-sm min-[640px]:fixed min-[640px]:right-4 min-[640px]:bottom-4 min-[640px]:z-100 min-[640px]:w-88 min-[640px]:rounded-lg"
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 50 }}
                    transition={{ duration: 0.5, delay: 1 }}>
                    <h3 className="mb-2 text-lg font-semibold">{t("donationBanner.title")}</h3>
                    <p className="text-muted-foreground mb-4">
                        {rich("donationBanner.body", {
                            adFree: <u>{t("donationBanner.adFree")}</u>
                        })}
                    </p>
                    <div className="flex items-stretch gap-2">
                        <Button size="sm" className="flex-1" asChild>
                            <Link href="https://ko-fi.com/raidhub" target="_blank">
                                {t("donationBanner.support")}
                            </Link>
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => {
                                setKofiBannerDismissDate(new Date().toISOString())
                                setKofiBannerNotShown(0)
                            }}>
                            {t("donationBanner.dismiss")}
                        </Button>
                    </div>
                </m.div>
            )}
        </AnimatePresence>
    )
}
