import { ServerEnvironment } from "../src/lib/server/env"

try {
    ServerEnvironment.assertValid(process.env)
} catch (error) {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
}
