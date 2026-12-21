import { type ChangeEvent } from "react"

type ToggleProps = {
    value: boolean
    onToggle: (state: boolean) => void
    size: number
    id: string
}

const ToggleSwitch = ({ onToggle, size, value, id }: ToggleProps) => {
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        onToggle(event.target.checked)
    }

    const width = `${2 * size}px`
    const height = `${size}px`

    return (
        <div>
            <input
                type="checkbox"
                checked={value}
                name={id}
                id={id}
                className="peer hidden h-0 w-0"
                onChange={handleChange}
            />
            <label
                htmlFor={id}
                style={{ width, height, borderRadius: height }}
                className="relative block cursor-pointer bg-[#272727] transition-[background-color] duration-300 ease-in-out peer-checked:bg-[#ffa500] after:absolute after:top-[5%] after:left-[4%] after:h-[90%] after:w-[45%] after:rounded-[inherit] after:bg-white after:transition-all after:duration-300 after:ease-[ease] after:content-[''] peer-checked:after:left-[96%] peer-checked:after:-translate-x-full"
            />
        </div>
    )
}

export default ToggleSwitch
