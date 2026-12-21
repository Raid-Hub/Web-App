import { round } from "../math"

export function formattedNumber(num: number, locale: string, places = 2): string {
    return round(num, places).toLocaleString(locale)
}

export function truncatedNumber(num: number, locale: string): string {
    if (num < 100000) {
        return formattedNumber(num, locale)
    } else if (num < 1000000) {
        return formattedNumber(Math.floor(num / 1000), locale) + "k"
    } else {
        return formattedNumber(Math.floor(num / 1000000), locale) + "M"
    }
}

export function secondsToString(seconds: number): string {
    const time = Math.round(seconds)
    if (time < 60) {
        return `${time} second${time >= 2 ? "s" : ""}`
    } else if (time < 3600) {
        return `${Math.floor(time / 60)} minute${time >= 120 ? "s" : ""}`
    } else {
        return `${Math.floor(time / 3600)} hour${time >= 7200 ? "s" : ""}`
    }
}

export function secondsToHMS(seconds: number, alwaysIncludeSeconds: boolean): string {
    let time = Math.round(seconds)
    const hours = Math.floor(time / 3600)
    time -= hours * 3600
    const minutes = Math.floor(time / 60)
    time -= minutes * 60
    return `${hours ? hours + "h" : ""} ${hours || minutes ? minutes + "m" : ""}${
        !hours || alwaysIncludeSeconds ? ` ${time + "s"}` : ""
    }`
}

export function secondsToYDHMS(totalSeconds: number, count = 5): string {
    let time = Math.round(totalSeconds)
    const seconds = time % 60
    time -= seconds
    time /= 60

    const minutes = time % 60
    time -= minutes
    time /= 60

    const hours = time % 24
    time -= hours
    time /= 24

    const days = time % 365
    time -= days
    time /= 365

    const years = time
    const result = [
        years ? years + "y" : "",
        days ? days + "d" : "",
        hours ? hours + "h" : "",
        minutes ? minutes + "m" : "",
        seconds ? seconds + "s" : ""
    ].filter(Boolean)

    if (!result.length) {
        result.push("0s")
    }

    return result.slice(0, count).join(" ")
}

export function wrapText(text: string, maxChars: number): string {
    if (text.length <= maxChars) {
        return text
    }

    const lines: string[] = []
    let current = ""

    for (const word of text.split(" ")) {
        if (!current) {
            current = word
            continue
        }

        const next = `${current} ${word}`
        if (next.length <= maxChars) {
            current = next
        } else {
            lines.push(current)
            current = word
        }
    }

    if (current) {
        lines.push(current)
    }

    return lines.join("\n")
}

const domParser = typeof window !== "undefined" ? new DOMParser() : null
export const decodeHtmlEntities = (html: string) => {
    if (typeof window === "undefined") return html
    const doc = domParser!.parseFromString(html, "text/html")
    return doc.body.textContent ?? ""
}
