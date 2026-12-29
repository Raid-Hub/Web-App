import type { ErrorEvent } from "@sentry/nextjs"
import { describe, expect, test } from "bun:test"
import { shouldDropClientEvent, shouldSkipCapture } from "./policy"

function referenceErrorEvent(message: string, filename: string): ErrorEvent {
    return {
        type: undefined,
        exception: {
            values: [
                {
                    type: "ReferenceError",
                    value: message,
                    stacktrace: { frames: [{ filename }] }
                }
            ]
        }
    }
}

describe("pageHiddenToOthersPage injected by in-app browsers", () => {
    test("Safari and Chrome phrasings are dropped when only the page URL is in the stack", () => {
        for (const message of [
            "Can't find variable: pageHiddenToOthersPage",
            "pageHiddenToOthersPage is not defined"
        ]) {
            expect(shouldDropClientEvent(referenceErrorEvent(message, "app:///clan/5345559"))).toBe(
                true
            )
            expect(shouldSkipCapture(new ReferenceError(message))).toBe(true)
        }
    })

    test("an undefined variable in app source is still reported", () => {
        expect(
            shouldDropClientEvent(
                referenceErrorEvent(
                    "Can't find variable: someAppVariable",
                    "app:///_next/static/chunks/src/app/clan/page.js"
                )
            )
        ).toBe(false)
    })
})

describe("SCDynimacBridge injected by Snapchat's in-app browser", () => {
    test("document-level errors are dropped but app-source errors are still reported", () => {
        const message = "Can't find variable: SCDynimacBridge"

        expect(shouldDropClientEvent(referenceErrorEvent(message, "app:///"))).toBe(true)
        expect(
            shouldDropClientEvent(
                referenceErrorEvent(message, "app:///_next/static/chunks/src/app/page.js")
            )
        ).toBe(false)
    })
})
