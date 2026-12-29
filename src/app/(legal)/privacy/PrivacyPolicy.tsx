"use client"

import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import privacy from "~/messages/en/legal-privacy.json"
import { LegalPage } from "../LegalPage"

const effectiveDate = new Date("August 23, 2024 10:35 PM EDT")

export const PrivacyPolicy = () => {
    const { t, rich } = useTranslations("legal-privacy", privacy)
    return (
        <LegalPage title={t("title")} effectiveDate={effectiveDate}>
            <p>{t("intro")}</p>
            <h2>{t("thirdPartyHeading")}</h2>
            <p>{t("thirdPartyBody")}</p>
            <h2>{t("googleDataHeading")}</h2>
            <p>{t("googleDataBody")}</p>
            <h3>{t("googleSharedHeading")}</h3>
            <p>{t("googleSharedIntro")}</p>
            <ul>
                <li>{t("googleSharedConsent")}</li>
                <li>{t("googleSharedLegal")}</li>
                <p>
                    {rich("googleAdherence", {
                        policy: (
                            <Link href="https://developers.google.com/terms/api-services-user-data-policy#additional_requirements_for_specific_api_scopes">
                                {t("googlePolicyLink")}
                            </Link>
                        )
                    })}
                </p>
            </ul>
            <h2>{t("cookieHeading")}</h2>
            <p>{t("cookieDefinition")}</p>
            <p>{t("cookieNotify")}</p>
            <p>{t("cookieTypesIntro")}</p>
            <ol type="1">
                <li>{t("cookieFunctionalTitle")}</li>
                <p>{t("cookieFunctionalBody")}</p>
                <li>{t("cookieThirdPartyTitle")}</li>
                <p>{t("cookieThirdPartyBody")}</p>
                <ol type="a">
                    <li>{t("cookieThirdPartyPurpose")}</li>
                </ol>
            </ol>
            <h2>{t("modificationsHeading")}</h2>
            <p>{t("modificationsBody")}</p>
            <h2>{t("consentHeading")}</h2>
            <p>{t("consentCollection")}</p>
            <p>{t("consentApplies")}</p>
            <p>{t("consentAccount")}</p>
            <p>{t("consentDisagree")}</p>
            <p>{t("ownership")}</p>
        </LegalPage>
    )
}
