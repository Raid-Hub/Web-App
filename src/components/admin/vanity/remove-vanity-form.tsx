"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useForm } from "react-hook-form"
import z from "zod"
import { trpc } from "~/lib/trpc"

import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/shad/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "~/shad/form"
import { Input } from "~/shad/input"

const formSchema = z.object({
    vanity: z.string().min(1, { message: "Vanity string is required" })
})

type FormValues = z.infer<typeof formSchema>

export function RemoveVanityForm() {
    const { mutate, isLoading, isError, error, isSuccess, data } =
        trpc.admin.removeVanity.useMutation()

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            vanity: ""
        }
    })

    function onSubmit(values: FormValues) {
        mutate(values)
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Vanity Removal</CardTitle>
                <CardDescription>Remove a custom vanity URL from a user</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="vanity"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Vanity String</FormLabel>
                                    <FormControl>
                                        <Input placeholder="/vanity" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button
                            type="submit"
                            disabled={isLoading}
                            variant="destructive"
                            className="w-full">
                            {isLoading ? "Removing..." : "Remove Vanity"}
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
                                    Vanity removed for {data.user?.name ?? data.destinyMembershipId}
                                    :{" "}
                                    <Link
                                        href={`/profile/${data.destinyMembershipId}`}
                                        className="text-hyperlink font-medium underline">
                                        /profile/{data.destinyMembershipId}
                                    </Link>
                                </span>
                            </Alert>
                        )}
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
