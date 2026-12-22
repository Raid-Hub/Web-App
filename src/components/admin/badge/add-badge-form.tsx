"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import z from "zod"
import { trpc } from "~/lib/trpc"

import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/shad/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "~/shad/form"
import { Input } from "~/shad/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"

const formSchema = z.object({
    destinyMembershipId: z.string().min(1, { message: "Membership ID is required" }),
    badgeId: z.string().min(1, { message: "Badge is required" })
})

type FormValues = z.infer<typeof formSchema>

export function AddBadgeForm() {
    const { mutate, isLoading, isError, error, isSuccess, data } = trpc.admin.addBadge.useMutation()
    const { data: allBadges } = trpc.admin.listBadges.useQuery()

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            destinyMembershipId: "",
            badgeId: ""
        }
    })

    function onSubmit(values: FormValues) {
        mutate(values)
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Add a Badge</CardTitle>
                <CardDescription>
                    Assign a badge to a user by their Destiny Membership ID
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="destinyMembershipId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Destiny Membership ID</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="number"
                                            placeholder="Enter membership ID"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="badgeId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Badge</FormLabel>
                                    <Select
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a badge" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {allBadges?.map(badge => (
                                                <SelectItem key={badge.id} value={badge.id}>
                                                    {badge.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={isLoading} className="w-full">
                            {isLoading ? "Adding..." : "Add Badge"}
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
                                <div className="font-medium">Badges for {data.name}:</div>
                                <ul className="mt-2 list-inside list-disc">
                                    {data.badges.map(badge => (
                                        <li key={badge.id}>{badge.name}</li>
                                    ))}
                                </ul>
                            </Alert>
                        )}
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
