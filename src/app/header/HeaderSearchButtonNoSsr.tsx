"use client"

import dynamic from "next/dynamic"

// prevents the SearchBar from being server-side rendered,
// specifically to avoid hydration issues with the cmdk icons
export const HeaderSearchButtonNoSsr = dynamic(() => import("./HeaderSearchButton"), {
    ssr: false
})
