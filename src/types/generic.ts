export type AtLeast<T, K extends keyof T> = T & Required<Pick<T, K>>
export type ErrorBoundaryProps = {
    error: Error & { digest?: string }
    reset: () => void
}

export type Prettify<T> = {
    [K in keyof T]: T[K]
} & {}

export type KeysWhichValuesExtend<Keys, Schema> = keyof {
    [key in keyof Keys as Keys[key] extends Schema ? key : never]: Keys[key]
}

export interface RGBA {
    blue: number
    green: number
    red: number
    alpha: number
}
