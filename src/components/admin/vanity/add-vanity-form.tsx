"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo } from "react"
import { useForm } from "react-hook-form"
import z from "zod"
import Link from "~/components/Link"
import { SinglePlayerSearchResult } from "~/components/SinglePlayerSearchResult"
import { PlayerPicker } from "~/components/admin/PlayerPicker"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { trpc } from "~/lib/trpc"
import admin from "~/messages/en/admin.json"
import { useRaidHubResolvePlayer } from "~/services/raidhub/useRaidHubResolvePlayer"

import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/shad/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "~/shad/form"
import { Input } from "~/shad/input"

type FormValues = { destinyMembershipId: string; vanity: string }

export function AddVanityForm() {
    const { t, rich } = useTranslations("admin", admin)
    const formSchema = useMemo(
        () =>
            z.object({
                destinyMembershipId: z.string().min(1, { message: t("vanityMembershipRequired") }),
                vanity: z.string().min(1, { message: t("vanityRequired") })
            }),
        [t]
    )
    const { mutate, isLoading, isError, error, isSuccess, data } =
        trpc.admin.createVanity.useMutation()

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            destinyMembershipId: "",
            vanity: ""
        }
    })

    function onSubmit(values: FormValues) {
        mutate(values)
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>{t("vanityCreateTitle")}</CardTitle>
                <CardDescription>{t("vanityCreateDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="destinyMembershipId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("vanityMembershipLabel")}</FormLabel>
                                    <FormControl>
                                        <PlayerPicker
                                            ref={field.ref}
                                            onBlur={field.onBlur}
                                            onPick={field.onChange}
                                        />
                                    </FormControl>
                                    {field.value && <PickedPlayer membershipId={field.value} />}
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="vanity"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("vanityStringLabel")}</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={t("vanityCreatePlaceholder")}
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={isLoading} className="w-full">
                            {isLoading ? t("vanityCreating") : t("vanityCreate")}
                        </Button>

                        {isError && (
                            <Alert variant="error" className="mt-4">
                                <pre className="min-w-0 overflow-auto">
                                    {JSON.stringify(error.data, null, 2)}
                                </pre>
                            </Alert>
                        )}

                        {isSuccess && (
                            <Alert variant="info" className="mt-4 flex-col gap-1">
                                <span>
                                    {rich("vanityUpdated", {
                                        name: data.user?.name ?? data.destinyMembershipId,
                                        link: (
                                            <Link
                                                href={`/${data.vanity}`}
                                                className="text-hyperlink font-medium underline">
                                                /{data.vanity}
                                            </Link>
                                        )
                                    })}
                                </span>
                            </Alert>
                        )}
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}

/** Shows who the picked id belongs to before a vanity is attached to it. */
function PickedPlayer({ membershipId }: { membershipId: string }) {
    const { data } = useRaidHubResolvePlayer(membershipId)

    return data ? (
        <SinglePlayerSearchResult player={data} size={1} noLink />
    ) : (
        <p className="text-muted-foreground text-sm tabular-nums">{membershipId}</p>
    )
}
