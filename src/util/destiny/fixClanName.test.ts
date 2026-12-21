import { describe, expect, test } from "bun:test"
import { fixClanName } from "./fixClanName"

describe("fixClanName", () => {
    test("trims the invisible padding characters clans use to dodge the unique-name rule", () => {
        expect(fixClanName("ㅤㅤRaid Clanㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤ")).toBe("Raid Clan")
    })

    test("keeps blank characters inside the name", () => {
        expect(fixClanName("ㅤRaidㅤClan")).toBe("RaidㅤClan")
    })
})
