import { type ComponentPropsWithoutRef, type ReactNode } from "react"
import { useFormContext } from "react-hook-form"
import { cn } from "~/lib/tw"
import { type FormState } from "./instanceFinderSchema"

export function Input({
    label,
    type = "text",
    field
}: {
    label: string
    type?: string
    field: keyof FormState
}) {
    const { register } = useFormContext<FormState>()
    return (
        <div className="flex flex-col">
            <Label>{label}</Label>
            <input type={type} className="border-line-medium/50 border p-2" {...register(field)} />
        </div>
    )
}

export function Select<T extends keyof FormState>({
    label,
    field,
    options
}: {
    label: string
    field: T
    options: {
        value: Exclude<FormState[T], undefined>
        label: string
    }[]
}) {
    const { register } = useFormContext<FormState>()
    return (
        <div className="flex flex-col">
            <Label>{label}</Label>
            <select className="border-line-medium/50 border p-2" {...register(field)}>
                <option value="" className="bg-black">
                    Not Selected
                </option>
                {options.map(option => (
                    <option
                        key={String(option.value)}
                        value={String(option.value)}
                        className="bg-black">
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    )
}

export const Label = (props: ComponentPropsWithoutRef<"label">) => (
    <label className="mb-1 text-[14px]" {...props} />
)

export const FieldGroup = ({
    fullWidth,
    children
}: {
    fullWidth?: boolean
    children: ReactNode
}) => (
    <div
        className={cn(
            "flex flex-col items-start justify-start gap-4 p-4",
            fullWidth && "min-w-full"
        )}>
        {children}
    </div>
)

const buttonVariants = {
    destructive: "bg-[rgb(160,79,79)] hover:bg-[rgb(160,79,79)]/50",
    info: "bg-status-info hover:bg-status-info/50"
}

export const Button = ({
    variant,
    className,
    ...props
}: ComponentPropsWithoutRef<"button"> & { variant: keyof typeof buttonVariants }) => (
    <button
        className={cn(
            "w-full cursor-pointer rounded-[4px] border-0 px-4 py-2 text-white transition-[background-color] duration-100",
            buttonVariants[variant],
            className
        )}
        {...props}
    />
)
