/* eslint-disable @typescript-eslint/no-unused-vars */
"use client"

import { AnimatePresence, m } from "framer-motion"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"

export const DonationBanner = () => {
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
                    className="bg-[#e3e3e3] p-1 text-center font-semibold tracking-[0.05rem] text-[#050505] min-[640px]:fixed min-[640px]:right-4 min-[640px]:bottom-4 min-[640px]:z-100 min-[640px]:w-[320px] min-[640px]:rounded-2xl min-[640px]:shadow-[0_4px_10px_rgba(0,0,0,0.1)]"
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 50 }}
                    transition={{
                        duration: 0.5,
                        initial: {
                            delay: 1
                        }
                    }}>
                    <h3 className="mx-0 mt-0 mb-2 text-[1.25rem] font-bold text-[#333]">
                        Support RaidHub
                    </h3>
                    <p className="mb-4 text-left text-[0.9rem] text-[#444]">
                        RaidHub is committed to operating <u>ad-free</u> and remaining free to use.
                        If you enjoy using RaidHub and would like to see it continue to be
                        maintained, please consider supporting us by becoming a member or tipping us
                        on Ko-fi.
                    </p>
                    <div className="flex items-stretch justify-center gap-2 p-4">
                        <Link href="https://ko-fi.com/raidhub" target="_blank" className="flex-1">
                            <button className="cursor-pointer rounded-lg border-none bg-[#ff3b72] px-4 py-2 text-[0.9rem] font-semibold text-white transition-[background] duration-200 ease-[ease] hover:bg-[#e63363]">
                                Support RaidHub
                            </button>
                        </Link>
                        <button
                            className="cursor-pointer rounded-lg border-none bg-[gray] px-4 py-2 text-[0.9rem] font-semibold text-white transition-[background] duration-200 ease-[ease] hover:bg-[#5a5a5a]"
                            onClick={() => {
                                setKofiBannerDismissDate(new Date().toISOString())
                                setKofiBannerNotShown(0)
                            }}>
                            Not Today
                        </button>
                    </div>
                </m.div>
            )}
        </AnimatePresence>
    )
}
