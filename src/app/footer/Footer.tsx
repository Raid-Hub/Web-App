import { FooterBrand } from "./FooterBrand"
import { FooterLinks } from "./FooterLinks"
import { FooterNotes } from "./FooterNotes"

const getVersion = () => {
    const appVersion = process.env.APP_VERSION

    switch (process.env.APP_ENV) {
        case "local":
            return "local"
        case "preview":
        case "staging":
            return `${process.env.APP_ENV}-${appVersion}`
        case "production":
            return `${appVersion}`
        default:
            return "unknown"
    }
}

export const Footer = () => (
    <footer id="footer" className="bg-deep border-line-strong mt-auto border-t text-sm">
        <div className="mx-auto w-[95%] max-w-[120rem] pt-10 lg:w-[90%] lg:pt-14 xl:w-[85%]">
            <div className="grid gap-10 lg:grid-cols-[16rem_1fr] xl:gap-20">
                <FooterBrand />
                <FooterLinks />
            </div>
            <FooterNotes version={getVersion()} year={new Date().getFullYear()} />
            <div
                aria-hidden
                className="@container mt-8 h-[15vw] overflow-hidden select-none lg:mt-10 2xl:h-[min(15vw,18rem)]">
                <p className="text-raise text-center text-[25cqw] leading-[0.95] font-extrabold tracking-tighter whitespace-nowrap">
                    RaidHub
                </p>
            </div>
        </div>
    </footer>
)
