import { CloudflareStaticImage } from "../CloudflareImage"
import { PageWrapper } from "../PageWrapper"
import { HomeLogo } from "./HomeLogo"
import { HomeRecentlyVisited } from "./HomeRecentlyVisited"
import { HomeSearchButton } from "./HomeSearchButton"

export const HomeHero = () => (
    <section className="relative">
        <div className="relative isolate h-64 mask-t-from-85% mask-t-to-100% mask-b-from-50% mask-b-to-100% sm:h-96 lg:h-112 xl:absolute xl:top-0 xl:right-0 xl:-bottom-32 xl:h-auto xl:w-[70%] xl:max-w-360 xl:mask-r-from-85% xl:mask-r-to-100% xl:mask-l-from-75% xl:mask-l-to-100%">
            <CloudflareStaticImage
                cloudflareId="raidhubCitySplash"
                fill
                priority
                sizes="(min-width: 80rem) 70vw, 100vw"
                className="object-cover object-[20%_30%]"
            />
            <div className="bg-background absolute inset-0 opacity-20 mix-blend-color" />
        </div>
        <PageWrapper className="relative my-0 -mt-10 max-w-[120rem] xl:mt-0 xl:flex xl:min-h-[clamp(26rem,34vw,38rem)] xl:items-center">
            <div className="flex w-full flex-col gap-6 xl:max-w-104 xl:py-10">
                <h1 className="flex items-center gap-4">
                    <span className="from-logo size-16 bg-linear-to-b to-[color-mix(in_oklab,var(--logo),var(--raidhub)_40%)] mask-[url(/logo.png)] mask-contain sm:size-20" />
                    <HomeLogo />
                </h1>
                <HomeSearchButton />
                <HomeRecentlyVisited />
            </div>
        </PageWrapper>
    </section>
)
