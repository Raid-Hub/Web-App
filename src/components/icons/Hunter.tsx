import React from "react"
import { type SVGProps } from "../SVG"

export const HUNTER_VIEW_BOX = "4 4 24 24"
export const HUNTER_PATH =
    "m11.297 12.239 4.703-.016-4.705 7.078 4.705-.016-5.02 7.551h-4.77l4.764-7.062h-4.764l4.762-7.059h-4.762l5.083-7.534 4.707-.017zm9.406 0-4.703-7.075 4.707.017 5.083 7.534h-4.762l4.762 7.059h-4.764l4.764 7.062h-4.77l-5.02-7.551 4.705.016-4.705-7.078z"

const Hunter = React.forwardRef<SVGSVGElement, SVGProps>((props, ref) => {
    return (
        <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={HUNTER_VIEW_BOX} {...props}>
            <path fill="currentColor" d={HUNTER_PATH} />
        </svg>
    )
})
Hunter.displayName = "HunterIcon"

export default Hunter
