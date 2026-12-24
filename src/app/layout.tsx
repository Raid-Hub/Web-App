import type { Viewport } from "next"
import { Manrope } from "next/font/google"
import Script from "next/script"
import NextTopLoader from "nextjs-toploader"
import { type ReactNode } from "react"
import { AppearanceApplier } from "~/components/navigation/AppearanceApplier"
import { GlobalHotkeys } from "~/components/navigation/GlobalHotkeys"
import { RecentlyVisitedTracker } from "~/components/navigation/RecentlyVisitedTracker"
import { DestinyServiceStatusBanner } from "~/components/overlays/DestinyServiceStatusBanner"
import { DonationBanner } from "~/components/overlays/DonationBanner"
import { RaidHubStatusBanner } from "~/components/overlays/RaidHubStatusBanner"
import { ClientComponentManager } from "~/components/providers/ClientComponentManager"
import { LocaleManager } from "~/components/providers/LocaleManager"
import { QueryManager } from "~/components/providers/QueryManager"
import { RaidHubManifestManager } from "~/components/providers/RaidHubManifestManager"
import { SiteLanguageProvider } from "~/components/providers/SiteLanguageProvider"
import { BungieClientProvider } from "~/components/providers/session/BungieClientProvider"
import { ClientSessionManager } from "~/components/providers/session/ClientSessionManager"
import { SearchCommand } from "~/components/search/search-command"
import { SearchProvider } from "~/components/search/search-provider"
import { AppearanceSettings } from "~/lib/storage/appearanceSettings"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"
import { Toaster } from "~/shad/sonner"
import { TooltipProvider } from "~/shad/tooltip"
import Footer from "./footer"
import "./global.css"
import { Header } from "./header/Header"
import { HeaderContent } from "./header/HeaderContent"

const manrope = Manrope({
    subsets: ["latin", "latin-ext", "cyrillic", "vietnamese"],
    display: "swap"
})

export const runtime = "nodejs"
export const fetchCache = "default-no-store"
export const revalidate = false

export default async function RootLayout(params: { children: ReactNode }) {
    const manifest = await prefetchManifest()

    return (
        <html
            className="dark min-w-75 overflow-y-auto [overscroll-behavior-y:contain]"
            suppressHydrationWarning>
            <head>
                <meta name="discord:site" content="https://discord.raidhub.io" />
            </head>
            <Script
                id="appearance-theme-boot"
                strategy="beforeInteractive"
                dangerouslySetInnerHTML={{ __html: AppearanceSettings.themeBootScript }}
            />
            <body className={`relative m-0 flex min-h-[100svh] flex-col ${manrope.className}`}>
                <SiteLanguageProvider>
                    <QueryManager>
                        <BungieClientProvider>
                            <TooltipProvider delayDuration={400} disableHoverableContent>
                                <ClientSessionManager>
                                    <LocaleManager>
                                        <ClientComponentManager>
                                            <RaidHubManifestManager serverManifest={manifest}>
                                                <SearchProvider>
                                                    <Header>
                                                        <NextTopLoader
                                                            showSpinner={false}
                                                            speed={700}
                                                            height={3}
                                                            color="var(--foreground)"
                                                        />
                                                        <HeaderContent />
                                                    </Header>
                                                    <DonationBanner />
                                                    {/* <BungieFoundationBanner /> */}
                                                    <DestinyServiceStatusBanner />
                                                    <RaidHubStatusBanner />
                                                    {params.children}
                                                    <Footer />
                                                    <SearchCommand />
                                                    <GlobalHotkeys />
                                                    <RecentlyVisitedTracker />
                                                    <AppearanceApplier />
                                                    <Toaster />
                                                </SearchProvider>
                                            </RaidHubManifestManager>
                                        </ClientComponentManager>
                                    </LocaleManager>
                                </ClientSessionManager>
                            </TooltipProvider>
                        </BungieClientProvider>
                    </QueryManager>
                </SiteLanguageProvider>
            </body>
        </html>
    )
}

export { baseMetadata as metadata } from "~/lib/metadata"

export const viewport: Viewport = {
    colorScheme: "dark",
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    themeColor: "#000000"
}
