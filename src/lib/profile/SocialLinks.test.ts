import { describe, expect, test } from "bun:test"
import { SocialLinks, type SocialProvider } from "./SocialLinks"

const accepted: [SocialProvider, string, string, string | null][] = [
    ["twitter", "raider", "@raider", "https://x.com/raider"],
    ["twitter", " @Raid_er ", "@Raid_er", "https://x.com/Raid_er"],
    ["twitter", "https://twitter.com/raider/", "@raider", "https://x.com/raider"],
    ["twitter", "x.com/raider?s=20", "@raider", "https://x.com/raider"],
    ["twitch", "raider", "raider", "https://twitch.tv/raider"],
    ["twitch", "https://www.twitch.tv/raider", "raider", "https://twitch.tv/raider"],
    ["youtube", "@raid.er-1", "@raid.er-1", "https://youtube.com/@raid.er-1"],
    ["youtube", "youtube.com/@raider?si=abc", "@raider", "https://youtube.com/@raider"],
    ["youtube", "@한글", "@한글", "https://youtube.com/@한글"],
    ["youtube", "@ai·r", "@ai·r", "https://youtube.com/@ai·r"],
    ["youtube", "@ผู้เล่น", "@ผู้เล่น", "https://youtube.com/@ผู้เล่น"],
    ["youtube", "https://youtube.com/@%E3%82%89%E3%81%84", "@らい", "https://youtube.com/@らい"],
    ["speedrun", "darkid", "darkid", "https://speedrun.com/users/darkid"],
    [
        "speedrun",
        "https://www.speedrun.com/users/darkid",
        "darkid",
        "https://speedrun.com/users/darkid"
    ],
    ["speedrun", "speedrun.com/users/Zo%C3%AB", "Zoë", "https://speedrun.com/users/Zo%C3%AB"],
    ["discord", "@raider.name_1", "raider.name_1", null]
]

const rejected: [SocialProvider, string][] = [
    ["twitter", ""],
    ["twitter", "@"],
    ["twitter", "sixteen_letters_"],
    ["twitter", "https://x.com.evil.example/raider"],
    ["twitter", "https://evil.example/x.com/raider"],
    ["twitter", "https://x.com/raider/status/1"],
    ["twitter", "javascript:alert(1)"],
    ["twitter", "https://user@x.com/raider"],
    ["twitch", "https://youtube.com/raider"],
    ["twitch", "rai der"],
    ["youtube", "https://youtube.com/watch?v=abc"],
    ["speedrun", "https://speedrun.com/darkid"],
    ["speedrun", "../admin"],
    ["speedrun", "speedrun.com/users/%zz"],
    ["youtube", "youtube.com/@%E3%2F"],
    ["discord", "a".repeat(33)],
    ["discord", "https://discord.com/users/1"]
]

describe("SocialLinks.parse", () => {
    test("asks for the name of a channel link, which does not carry one", () => {
        const channel = "UCabc_DEF-12345678901234".slice(0, 24)

        expect(SocialLinks.parse("youtube", `https://www.youtube.com/channel/${channel}`)).toEqual({
            ok: true,
            displayName: null,
            url: `https://youtube.com/channel/${channel}`,
            youtubeChannelId: channel
        })
    })

    test.each(accepted)("reads %s input %p", (provider, input, displayName, url) => {
        expect(SocialLinks.parse(provider, input)).toEqual({ ok: true, displayName, url })
    })

    // Anything let through here becomes a link on a public profile
    test.each(rejected)("refuses %s input %p", (provider, input) => {
        expect(SocialLinks.parse(provider, input)).toEqual({ ok: false, reason: "invalid" })
    })

    test.each([
        "raider",
        "https://youtube.com/channel/UC123",
        "youtube.com/c/raider",
        "youtube.com/user/raider"
    ])("asks for the @handle link when given %p", input => {
        expect(SocialLinks.parse("youtube", input)).toEqual({ ok: false, reason: "youtubeHandle" })
    })
})
