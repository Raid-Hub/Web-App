export type Device = { isApple: boolean; isMobile: boolean }

export const unknownDevice: Device = { isApple: false, isMobile: false }

export function parseDevice(userAgent: string): Device {
    return {
        isApple: /Macintosh|iPhone|iPad|iPod/.test(userAgent),
        isMobile: userAgent.includes("Mobi") && !userAgent.includes("iPad")
    }
}
