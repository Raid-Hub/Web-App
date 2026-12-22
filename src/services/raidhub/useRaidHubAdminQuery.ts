import { useMutation } from "@tanstack/react-query"
import { useCallback, useRef } from "react"
import { useSession } from "~/hooks/app/useSession"
import type { RaidHubAdminQueryBody } from "~/services/raidhub/types"
import { postRaidHubApi } from "./common"

export const useRaidHubAdminQuery = () => {
    const abortController = useRef<AbortController | null>(null)
    const session = useSession()

    const mutation = useMutation({
        mutationKey: ["raidhub", "admin", "query"] as const,
        mutationFn: (body: RaidHubAdminQueryBody) => {
            const controller = new AbortController()
            abortController.current = controller
            return postRaidHubApi("/admin/query", "post", body, null, null, {
                headers: session.data?.raidHubAccessToken?.value
                    ? {
                          Authorization: "Bearer " + session.data.raidHubAccessToken.value
                      }
                    : {},
                signal: controller.signal
            }).then(res => res.response)
        }
    })

    const cancel = useCallback(() => {
        abortController.current?.abort()
    }, [])

    return { mutation, cancel }
}
