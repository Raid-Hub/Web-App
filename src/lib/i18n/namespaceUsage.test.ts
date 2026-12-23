import { expect, test } from "bun:test"
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"

const SOURCE_ROOT = path.join(__dirname, "../..")

class SourceFiles {
    static all(directory: string): string[] {
        return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
            const full = path.join(directory, entry.name)
            if (entry.isDirectory()) return SourceFiles.all(full)
            return /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.") ? [full] : []
        })
    }
}

test("each useTranslations call passes the English file of the namespace it names", () => {
    const mismatches: string[] = []
    for (const file of SourceFiles.all(SOURCE_ROOT)) {
        const source = readFileSync(file, "utf8")
        for (const call of source.matchAll(/useTranslations\(\s*"([a-z-]+)"\s*,\s*(\w+)\s*\)/g)) {
            const [, namespace, identifier] = call
            const importMatch = source.match(
                new RegExp(`import ${identifier} from "~/messages/en/([a-z-]+)\\.json"`)
            )
            if (importMatch?.[1] !== namespace) {
                mismatches.push(
                    `${path.relative(SOURCE_ROOT, file)}: ${namespace} with ${identifier}`
                )
            }
        }
    }
    expect(mismatches).toEqual([])
})
