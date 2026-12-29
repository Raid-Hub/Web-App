"use client"

import { useMutation } from "@tanstack/react-query"
import { getGroupByNameV2 } from "bungie-net-core/endpoints/GroupV2"
import { Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useBungieClient } from "~/components/providers/session/BungieClientProvider"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import clans from "~/messages/en/clans.json"
import { BungiePlatformError } from "~/models/BungieAPIError"
import { Button } from "~/shad/button"
import { Input } from "~/shad/input"

export const ClanSearch = () => {
    const { t } = useTranslations("clans", clans)
    const bungieClient = useBungieClient()
    const router = useRouter()
    const [name, setName] = useState("")

    const { mutate, reset, error, isLoading } = useMutation({
        // Bungie only matches whole clan names, ignoring case
        mutationFn: (groupName: string) =>
            getGroupByNameV2(bungieClient, { groupName, groupType: 1 }),
        onSuccess: res => router.push(`/clan/${res.Response.detail.groupId}`)
    })
    const isNotFound = error instanceof BungiePlatformError && error.ErrorCode === 686

    return (
        <form
            role="search"
            className="mb-3 max-w-sm"
            onSubmit={event => {
                event.preventDefault()
                if (name.trim()) mutate(name.trim())
            }}>
            <div className="flex gap-1">
                <Input
                    type="search"
                    autoComplete="off"
                    aria-label={t("search.label")}
                    placeholder={t("search.placeholder")}
                    value={name}
                    onChange={event => {
                        setName(event.target.value)
                        reset()
                    }}
                />
                <Button
                    type="submit"
                    variant="outline"
                    size="icon"
                    aria-label={t("search.label")}
                    disabled={isLoading}>
                    <Search />
                </Button>
            </div>
            {!!error && (
                <p role="alert" className="text-muted-foreground mt-2 text-sm">
                    {isNotFound
                        ? t("search.empty")
                        : t("error", { message: (error as Error).message })}
                </p>
            )}
        </form>
    )
}
