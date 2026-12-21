import styled from "styled-components"
import { $media } from "~/lib/media"
import { Flex } from "./__deprecated__/layout/Flex"

export const TabSelector = styled(Flex).attrs({
    $padding: 0.5,
    $gap: 0,
    $direction: "row",
    $align: "flex-start",
    $crossAxis: "flex-end",
    $wrap: true
})`
    & [aria-selected] {
        border-bottom: 1.5px solid ${props => props.theme.colors.border.dark};
        transition: border 150ms ease-in;
    }
    & [aria-selected="true"] {
        border-bottom: 1.5px solid ${props => props.theme.colors.brand.primary};
    }
    & > * {
        cursor: pointer;
    }

    ${$media.max.mobile`
        & h4 {
            font-size: 0.75rem;
        }
    `}
`
