import { useCallback } from "react"
import Hunter from "~/components/icons/Hunter"
import QuestionMark from "~/components/icons/QuestionMark"
import Titan from "~/components/icons/Titan"
import Warlock from "~/components/icons/Warlock"

export const useGetCharacterClass = () => {
    return useCallback((classHash: number | null): [typeof Titan, string] => {
        switch (classHash) {
            case 3655393761:
                return [Titan, "Titan"]
            case 671679327:
                return [Hunter, "Hunter"]
            case 2271682572:
                return [Warlock, "Warlock"]
            default:
                return [QuestionMark, "Unknown"]
        }
    }, [])
}
