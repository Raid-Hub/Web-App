import { Github, Mail, Twitter } from "lucide-react"
import Link from "~/components/Link"
import { DiscordIcon } from "~/components/icons/DiscordIcon"
import { KofiIcon } from "~/components/icons/Kofi"
import { FooterCredits, FooterLegalLinks } from "./FooterText"

let version = "unknown"
switch (process.env.APP_ENV) {
    case "local":
        version = "local"
        break
    case "preview":
        version = `preview-${process.env.APP_VERSION}`
        break
    case "staging":
        version = `staging-${process.env.APP_VERSION}`
        break
    case "production":
        version = `${process.env.APP_VERSION}`
        break
}

const contactIcons = [
    {
        url: "https://ko-fi.com/raidhub",
        Icon: KofiIcon
    },
    {
        url: `https://discord.raidhub.io`,
        Icon: DiscordIcon
    },
    {
        url: "https://www.twitter.com/raidhubio",
        Icon: Twitter
    },
    {
        url: "https://github.com/Raid-Hub",
        Icon: Github
    },
    {
        url: `mailto:admin@raidhub.io`,
        Icon: Mail
    }
]

export default function Footer() {
    return (
        <footer
            id="footer"
            className="bg-background border-line h-footer text-subtle mt-auto flex min-w-full justify-between overflow-hidden border-t p-2 text-sm">
            <div className="flex h-full flex-col items-start justify-between">
                <FooterCredits />
                <p>
                    RaidHub <span className="text-muted-foreground">{version}</span>
                </p>
            </div>
            <div className="flex h-full flex-col items-end justify-between">
                <div className="flex items-center justify-center gap-4">
                    {contactIcons.map(({ url, Icon }, key) => (
                        <Link
                            key={key}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-subtle hover:text-muted-foreground transition-colors">
                            <Icon className="size-6" />
                        </Link>
                    ))}
                </div>
                <FooterLegalLinks />
            </div>
        </footer>
    )
}
