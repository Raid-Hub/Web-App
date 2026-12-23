import { expect, test } from "bun:test"
import { ProfileBorders } from "~/lib/profile/ProfileBorders"
import account from "~/messages/en/account.json"

const english = account as Record<string, string>

test("the editor shows each border's name and unlock rule exactly as the catalog the server checks against", () => {
    const shown = ProfileBorders.CATALOG.map(border => ({
        id: border.id ?? "none",
        name: english[`borderName.${border.id ?? "none"}`],
        rule: english[`borderRule.${border.id ?? "none"}`]
    }))
    const catalog = ProfileBorders.CATALOG.map(border => ({
        id: border.id ?? "none",
        name: border.name,
        rule: border.rule
    }))
    expect(shown).toEqual(catalog)
})
