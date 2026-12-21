import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { NextResponse } from "next/server"
import { baseUrl } from "~/lib/server/utils"
import { prefetchActivity } from "~/lib/pgcr/server"
import { prefetchManifest } from "~/services/raidhub/prefetchRaidHubManifest"
import { createElement } from "react"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
    const out: Record<string, unknown> = { baseUrl, envDeploy: process.env.DEPLOY_URL ?? null }
    const step = new URL(req.url).searchParams.get("s") ?? "info"
    try {
        const font = await readFile(join(process.cwd(), "src/app/pgcr/[instanceId]/Inter-SemiBold.ttf"))
        out.font = { len: font.length, head: font.subarray(0, 4).toString("hex"), ctor: font.constructor.name }
        const probe = async (name: string, url: string) => {
            try {
                const r = await fetch(url)
                const b = new Uint8Array(await r.arrayBuffer())
                out[name] = { url, status: r.status, ct: r.headers.get("content-type"), head: Buffer.from(b.subarray(0, 6)).toString("latin1") }
            } catch (e) {
                out[name] = { url, err: String(e) }
            }
        }
        await probe("logo", baseUrl + "/logo.png")
        const activity = await prefetchActivity("16914140547")
        const manifest = await prefetchManifest()
        out.activityOk = !!activity
        out.splashKeys = Object.keys(manifest.splashUrls).length
        if (step === "render") {
            const ab = font.buffer.slice(font.byteOffset, font.byteOffset + font.byteLength)
            return new ImageResponse(createElement("div", { style: { display: "flex", fontFamily: "Inter" } }, "hello"), {
                width: 200, height: 100,
                fonts: [{ name: "Inter", data: ab as ArrayBuffer, style: "normal", weight: 400 }]
            })
        }
        if (step === "renderbuf") {
            return new ImageResponse(createElement("div", { style: { display: "flex", fontFamily: "Inter" } }, "hello"), {
                width: 200, height: 100,
                fonts: [{ name: "Inter", data: font as unknown as ArrayBuffer, style: "normal", weight: 400 }]
            })
        }
    } catch (e) {
        out.err = String(e)
    }
    return NextResponse.json(out)
}
