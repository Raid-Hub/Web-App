import { type inferRouterOutputs } from "@trpc/server"
import { type AppRouter } from "~/lib/server/trpc"

type RouterOutput = inferRouterOutputs<AppRouter>

export type AppProfile = RouterOutput["profile"]["getUnique"]

export { type PGCRReportDetails } from "~/lib/server/trpc/procedures/admin/reports"
