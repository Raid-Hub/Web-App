"use client"

import { ProfileBorderFrame } from "~/components/profile/user/ProfileBorderFrame"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { ProfileBorders, type ProfileBorder } from "~/lib/profile/ProfileBorders"
import { trpc } from "~/lib/trpc"
import { cn } from "~/lib/tw"
import account from "~/messages/en/account.json"
import { Alert } from "~/shad/alert"

type Props = {
    destinyMembershipId: string
}

export function ProfileBorderSelector({ destinyMembershipId }: Props) {
    const { t } = useTranslations("account", account)
    const utils = trpc.useUtils()

    const { data: chosenId = null } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId },
        { select: data => data?.profileBorder ?? null }
    )
    const unlocked = trpc.user.getUnlockedProfileBorders.useQuery({ destinyMembershipId })

    const save = trpc.user.updateProfile.useMutation({
        onSuccess: () => utils.profile.getUnique.invalidate({ destinyMembershipId })
    })

    return (
        <div className="flex flex-col gap-3">
            {unlocked.isError ? (
                <Alert variant="error">{unlocked.error.message}</Alert>
            ) : !unlocked.data ? (
                <p className="text-muted-foreground text-sm">{t("borderChecking")}</p>
            ) : (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2">
                    {ProfileBorders.CATALOG.map(border => {
                        const available = border.id === null || unlocked.data.includes(border.id)
                        const key = border.id ?? "none"
                        const rule = t(`borderRule.${key}`)
                        return (
                            <li key={border.id ?? "none"}>
                                <button
                                    type="button"
                                    title={available ? rule : t("borderLockedTitle", { rule })}
                                    aria-pressed={border.id === chosenId}
                                    disabled={!available || save.isLoading}
                                    onClick={() =>
                                        save.mutate({
                                            destinyMembershipId,
                                            data: { profileBorder: border.id }
                                        })
                                    }
                                    className={cn(
                                        "focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 border p-2 text-left outline-none focus-visible:ring-2 disabled:cursor-not-allowed",
                                        !available && "opacity-50",
                                        border.id === chosenId
                                            ? "border-foreground ring-foreground ring-1"
                                            : "border-line hover:border-foreground/60"
                                    )}>
                                    <BorderPreview border={border} />
                                    <span className="min-w-0">
                                        <span className="block text-sm font-medium">
                                            {t(`borderName.${key}`)}
                                        </span>
                                        <span className="text-muted-foreground block text-xs">
                                            {available ? t("borderUnlocked") : t("borderLocked")}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
            <ul className="text-muted-foreground list-disc pl-5 text-xs">
                {ProfileBorders.CATALOG.flatMap(border =>
                    border.id === null ? [] : [border.id]
                ).map(id => (
                    <li key={id}>
                        {t("borderRuleLine", {
                            name: t(`borderName.${id}`),
                            rule: t(`borderRule.${id}`)
                        })}
                    </li>
                ))}
            </ul>

            {save.isError && <Alert variant="error">{save.error.message}</Alert>}
        </div>
    )
}

function BorderPreview({ border }: { border: ProfileBorder }) {
    return (
        <ProfileBorderFrame border={border} className="size-12">
            <span aria-hidden className="bg-raise block size-full" />
        </ProfileBorderFrame>
    )
}
