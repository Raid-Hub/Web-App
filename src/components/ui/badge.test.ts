import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const css = readFileSync(join(process.cwd(), "src/app/global.css"), "utf8")

class Rgb {
    constructor(private readonly hex: string) {}

    get luminance() {
        const [r, g, b] = [1, 3, 5]
            .map(i => parseInt(this.hex.slice(i, i + 2), 16) / 255)
            .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }

    contrastWith(other: Rgb) {
        const [hi, lo] = [this.luminance, other.luminance].sort((a, b) => b - a)
        return (hi + 0.05) / (lo + 0.05)
    }
}

const token = (name: string) => {
    const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6});`))
    if (!match) throw new Error(`token --${name} is not a 6-digit hex in global.css`)
    return new Rgb(match[1])
}

describe("solid tag colors", () => {
    test.each(["orange", "yellow", "green", "grey"])(
        "%s tag text stays readable on its fill (WCAG AA 4.5:1)",
        tone => {
            expect(
                token(`tag-${tone}`).contrastWith(token(`tag-${tone}-foreground`))
            ).toBeGreaterThanOrEqual(4.5)
        }
    )
})
