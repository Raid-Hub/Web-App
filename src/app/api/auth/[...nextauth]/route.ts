import { type NextRequest } from "next/server"
import { GET as authJsGET, POST as authJsPOST } from "~/lib/server/auth"
import { AuthServiceConfig } from "~/lib/server/auth/service/AuthServiceConfig"
import { NewAuthRoutes } from "~/lib/server/auth/service/NewAuthRoutes"

export async function GET(req: NextRequest) {
    if (AuthServiceConfig.isEnabled()) {
        const handled = await NewAuthRoutes.fromEnv().compat(req)
        if (handled) return handled
    }
    return authJsGET(req)
}

export async function POST(req: NextRequest) {
    if (AuthServiceConfig.isEnabled()) {
        const handled = await NewAuthRoutes.fromEnv().compat(req)
        if (handled) return handled
    }
    return authJsPOST(req)
}
