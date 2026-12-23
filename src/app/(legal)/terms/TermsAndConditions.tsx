"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import terms from "~/messages/en/legal-terms.json"
import { LegalPage } from "../LegalPage"

const effectiveDate = new Date("March 9, 2024 10:56 PM EST")

export const TermsAndConditions = () => {
    const { t, rich } = useTranslations("legal-terms", terms)
    return (
        <LegalPage title={t("title")} effectiveDate={effectiveDate}>
            <p>{t("intro")}</p>
            <p>{t("agreement")}</p>
            <p>{t("disputeNotice")}</p>
            <h2>{t("ipHeading")}</h2>
            <p>{t("ipBody")}</p>
            <h2>{t("dataHeading")}</h2>
            <p>
                {rich("dataBody", {
                    bungieTerms: (
                        <a href="https://www.bungie.net/7/en/Legal/terms" target="_blank">
                            {t("dataBungieTermsLink")}
                        </a>
                    )
                })}
            </p>
            <h2>{t("accountsHeading")}</h2>
            <p>{t("accountsBody")}</p>
            <p>{t("accountsAgreeIntro")}</p>
            <ol type="1">
                <li>
                    <p>{t("accountsItemAccurate")}</p>
                </li>
                <li>
                    <p>{t("accountsItemPersonalUse")}</p>
                </li>
                <li>
                    <p>{t("accountsItemCommunications")}</p>
                </li>
                <li>
                    <p>{t("accountsItemMaintainFirst")}</p>
                </li>
                <li>
                    <p>{t("accountsItemMaintainSecond")}</p>
                </li>
                <li>
                    <p>{t("accountsItemPassword")}</p>
                </li>
                <p>{t("accountsImpersonationPartial")}</p>
            </ol>
            <p>{t("accountsImpersonation")}</p>
            <h2>{t("linksHeading")}</h2>
            <p>{t("linksBody")}</p>
            <h2>{t("liabilityHeading")}</h2>
            <p>{t("liabilityBody")}</p>
            <h2>{t("indemnityHeading")}</h2>
            <p>{t("indemnityBody")}</p>
            <h2>{t("disputeHeading")}</h2>
            <p>{t("disputeArbitration")}</p>
            <p>{t("disputeExceptions")}</p>
            <h2>{t("severabilityHeading")}</h2>
            <p>{t("severabilityBody")}</p>
            <h2>{t("changesHeading")}</h2>
            <p>{t("changesBody")}</p>
            <h2>{t("contactHeading")}</h2>
            {t("contactBody")}
        </LegalPage>
    )
}
