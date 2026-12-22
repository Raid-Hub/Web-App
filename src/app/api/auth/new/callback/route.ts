import { type NextRequest } from "next/server"
import { AuthServiceConfig } from "~/lib/server/auth/service/AuthServiceConfig"
import { NewAuthRoutes } from "~/lib/server/auth/service/NewAuthRoutes"

export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
    if (!AuthServiceConfig.isEnabled()) return new Response("Not Found", { status: 404 })
    return NewAuthRoutes.fromEnv().callback(req)
}
