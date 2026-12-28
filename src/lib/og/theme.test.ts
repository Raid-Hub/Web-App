import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { OG_THEME } from "./theme"

const css = readFileSync(join(process.cwd(), "src/app/global.css"), "utf8")

describe("preview image colors", () => {
    test.each(Object.entries(OG_THEME))(
        "--%s matches global.css, so preview images do not keep a retired color",
        (name, value) => {
            expect(css).toContain(`--${name}: ${value};`)
        }
    )
})
