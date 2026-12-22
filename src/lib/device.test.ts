import { describe, expect, test } from "bun:test"
import { parseDevice, unknownDevice } from "./device"

const iphone =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
const ipad =
    "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
const mac =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"
const pixel =
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36"
const androidTablet =
    "Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
const firefoxAndroid = "Mozilla/5.0 (Android 14; Mobile; rv:127.0) Gecko/127.0 Firefox/127.0"
const windows =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"

describe("parseDevice", () => {
    test("shows the Apple shortcut key on Mac, iPhone and iPad but not on Windows or Android", () => {
        expect(parseDevice(mac).isApple).toBe(true)
        expect(parseDevice(iphone).isApple).toBe(true)
        expect(parseDevice(ipad).isApple).toBe(true)
        expect(parseDevice(windows).isApple).toBe(false)
        expect(parseDevice(pixel).isApple).toBe(false)
    })

    test("treats phones as mobile and tablets and desktops as not mobile", () => {
        expect(parseDevice(iphone).isMobile).toBe(true)
        expect(parseDevice(pixel).isMobile).toBe(true)
        expect(parseDevice(firefoxAndroid).isMobile).toBe(true)
        expect(parseDevice(ipad).isMobile).toBe(false)
        expect(parseDevice(androidTablet).isMobile).toBe(false)
        expect(parseDevice(mac).isMobile).toBe(false)
    })

    test("an empty user agent matches the pre-hydration default", () => {
        expect(parseDevice("")).toEqual(unknownDevice)
    })
})
