export type Device = { isApple: boolean; isMobile: boolean }

export const unknownDevice: Device = { isApple: false, isMobile: false }

export function parseDevice(userAgent: string): Device {
    return {
        isApple: /Macintosh|iPhone|iPad|iPod/.test(userAgent),
        isMobile: /Mobi/.test(userAgent) && !/iPad/.test(userAgent)
    }
}
