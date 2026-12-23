"use client"
import "katex/dist/katex.min.css"
import { BlockMath } from "react-katex"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import faq from "~/messages/en/faq.json"

export const WFRAnswer = () => {
    const { t, rich } = useTranslations("faq", faq)
    const raidNumber = 15
    const placement = 26
    const wfrExample = (Math.pow(1.25, raidNumber - 1) / Math.sqrt(placement)).toFixed(3)

    return (
        <div className="space-y-4">
            <p>{rich("wfrIntro", { acronym: <strong>WFR</strong> })}</p>

            <BlockMath
                math={`\\sum_{raid=1}^{\\text{${t("wfrFormulaTotalRaids")}}} \\frac{1.25^{(raid-1)}}{\\sqrt{\\text{${t("wfrFormulaPlacement")}}}}`}
            />

            <p className="text-center">
                {rich("wfrExample", {
                    placement: <strong>{t("ordinal", { n: placement })}</strong>,
                    raid: "The Desert Perpetual",
                    raidNumber: t("ordinal", { n: raidNumber })
                })}
            </p>

            <BlockMath
                math={`\\frac{1.25^{(${raidNumber}-1)}}{\\sqrt{${placement}}} \\approx ${wfrExample}`}
            />
        </div>
    )
}
