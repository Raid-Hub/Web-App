import * as Sentry from "@sentry/nextjs"
import { installBrowserCompatShims } from "./lib/browser-compat"
import { beforeSendClientEvent } from "./lib/sentry/client"
import {
    getSentryDsnForClient,
    getSentryEnvironment,
    getSentryRelease,
    getTracesSampleRate
} from "./lib/sentry/env"
import { BROWSER_EXTENSION_URL_PATTERNS } from "./lib/sentry/extension"
import { sentrySharedOptions } from "./lib/sentry/shared-options"

installBrowserCompatShims()

const dsn = getSentryDsnForClient()

if (dsn) {
    Sentry.init({
        dsn,
        environment: getSentryEnvironment(),
        release: getSentryRelease(),
        tracesSampleRate: getTracesSampleRate(),
        debug: process.env.NODE_ENV !== "production",
        ...sentrySharedOptions,
        denyUrls: BROWSER_EXTENSION_URL_PATTERNS,
        beforeSend: beforeSendClientEvent
    })
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
