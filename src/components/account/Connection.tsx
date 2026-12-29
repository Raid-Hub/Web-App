import { useState } from "react"
import { type SVGComponent } from "~/components/SVG"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { type SocialProvider } from "~/lib/profile/SocialLinks"
import { trpc } from "~/lib/trpc"
import account from "~/messages/en/account.json"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"
import { TableCell, TableRow } from "~/shad/table"

export default function Connection({
    provider,
    serviceName,
    username,
    onChange,
    Icon
}: {
    provider: SocialProvider
    serviceName: string
    username: string | null
    onChange: () => void
    Icon: SVGComponent
}) {
    const { t } = useTranslations("account", account)
    const [input, setInput] = useState("")
    const link = trpc.user.linkSocial.useMutation({
        onSuccess() {
            setInput("")
            onChange()
        }
    })
    const unlink = trpc.user.removeByAccount.useMutation({ onSuccess: onChange })

    return (
        <TableRow>
            <TableCell>
                <span className="flex items-center gap-3 font-semibold">
                    <Icon color="white" sx={20} className="size-5 text-white" />
                    {serviceName}
                </span>
            </TableCell>
            <TableCell className="w-full whitespace-normal">
                {username ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-muted-foreground break-all">{username}</span>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => unlink.mutate({ providerId: provider })}
                            disabled={unlink.isLoading}>
                            {t("unlinkService", { service: serviceName })}
                        </Button>
                    </div>
                ) : (
                    <form
                        className="flex flex-wrap items-center justify-end gap-2"
                        onSubmit={event => {
                            event.preventDefault()
                            link.mutate({ provider, input })
                        }}>
                        <Input
                            value={input}
                            onChange={event => setInput(event.target.value)}
                            aria-label={serviceName}
                            placeholder={t(`linkPlaceholder.${provider}`)}
                            className="min-w-0 flex-1 basis-40"
                        />
                        <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            disabled={!input.trim() || link.isLoading}>
                            {t("linkService", { service: serviceName })}
                        </Button>
                        {link.error && (
                            <p role="alert" className="text-destructive w-full">
                                {link.error.message === "youtubeHandle"
                                    ? t("linkYoutubeHandle")
                                    : link.error.message === "channelNotFound"
                                      ? t("linkChannelNotFound")
                                      : link.error.message === "invalid"
                                        ? t("linkInvalid")
                                        : t("linkFailed")}
                            </p>
                        )}
                    </form>
                )}
            </TableCell>
        </TableRow>
    )
}
