import { describe, expect, test } from "bun:test"
import { DimLoadoutLink } from "./DimLoadoutLink"

const LOADOUT = encodeURIComponent('{"name":"Garden","classType":1,"equipped":[]}')
const APP_LINK = `https://app.destinyitemmanager.com/loadouts?loadout=${LOADOUT}`

describe("DimLoadoutLink.normalize", () => {
    test.each([
        ["https://dim.gg/4j5nz4q", "https://dim.gg/4j5nz4q"],
        ["https://dim.gg/4j5nz4q/", "https://dim.gg/4j5nz4q"],
        [
            "https://DIM.gg/4j5nz4q/Heart-of-Inmost-Light-Arc",
            "https://dim.gg/4j5nz4q/Heart-of-Inmost-Light-Arc"
        ],
        ["  https://dim.gg/4j5nz4q#top  ", "https://dim.gg/4j5nz4q"],
        [APP_LINK, APP_LINK],
        [
            `https://app.destinyitemmanager.com/4611686018488107374/d2/loadouts?loadout=${LOADOUT}#x`,
            `https://app.destinyitemmanager.com/4611686018488107374/d2/loadouts?loadout=${LOADOUT}`
        ]
    ])("%p is a DIM share link", (raw, expected) => {
        expect(DimLoadoutLink.normalize(raw)).toBe(expected)
    })

    test("normalizing a normalized link changes nothing, so a stored value survives re-checking at the edge", () => {
        const once = DimLoadoutLink.normalize(
            `https://app.destinyitemmanager.com/loadouts?loadout={"name":"a b+c"}`
        )!

        expect(DimLoadoutLink.normalize(once)).toBe(once)
    })

    test.each([
        "",
        "dim.gg/4j5nz4q",
        "javascript:alert(1)",
        "JaVaScRiPt:alert(1)",
        "data:text/html,hi",
        "http://dim.gg/4j5nz4q",
        "https://dim.gg@evil.com/4j5nz4q",
        "https://user:pw@dim.gg/4j5nz4q",
        "https://dim.gg\\@evil.com",
        "https://dim.gg.evil.com/4j5nz4q",
        "https://evil.com/dim.gg/4j5nz4q",
        "https://notdim.gg/4j5nz4q",
        "https://www.dim.gg/4j5nz4q",
        "https://dim.gg./4j5nz4q",
        "https://dim.gg:444/4j5nz4q",
        "https://dim.gg/abc",
        "https://dim.gg/4j5nz4q/a/b",
        "https://dim.gg/",
        "https://app.destinyitemmanager.com/loadouts",
        "https://app.destinyitemmanager.com/settings?loadout=x",
        "https://beta.destinyitemmanager.com/loadouts?loadout=x",
        "https://destinyitemmanager.com/loadouts?loadout=x",
        "https://app.destinyitemmanager.com.evil.com/loadouts?loadout=x"
    ])("%p is refused", raw => {
        expect(DimLoadoutLink.normalize(raw)).toBeNull()
    })

    test("a value over the length cap is refused even on an official host", () => {
        expect(
            DimLoadoutLink.normalize(
                `https://dim.gg/4j5nz4q/${"a".repeat(DimLoadoutLink.MAX_LENGTH)}`
            )
        ).toBeNull()
    })

    test("a link that only exceeds the cap once re-encoded is refused", () => {
        const loadout = "{".repeat(DimLoadoutLink.MAX_LENGTH - 80)

        expect(
            DimLoadoutLink.normalize(
                `https://app.destinyitemmanager.com/loadouts?loadout=${loadout}`
            )
        ).toBeNull()
    })
})
