import React from "react"
import { type SVGProps } from "../SVG"

export const TITAN_VIEW_BOX = "4 4 24 24"
export const TITAN_PATH =
    "m15.214 15.986-8.925-5.153v10.306zm1.572 0 8.925 5.153v-10.306zm8.109-5.629-8.856-5.193-8.896 5.17 8.896 5.136zm-.023 11.274-8.833-5.101-8.873 5.123 8.873 5.183z"

const Titan = React.forwardRef<SVGSVGElement, SVGProps>((props, ref) => {
    return (
        <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={TITAN_VIEW_BOX} {...props}>
            <path fill="currentColor" d={TITAN_PATH} />
        </svg>
    )
})
Titan.displayName = "TitanIcon"

export default Titan
