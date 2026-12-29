import nextCoreWebVitals from "eslint-config-next/core-web-vitals"
import tseslint from "typescript-eslint"

// The React Compiler rules that eslint-plugin-react-hooks 7 adds are off; the two classic hook rules stay.
const classicHookRules = new Set(["react-hooks/rules-of-hooks", "react-hooks/exhaustive-deps"])
const compilerRulesOff = Object.fromEntries(
    nextCoreWebVitals
        .flatMap(config => Object.keys(config.rules ?? {}))
        .filter(rule => rule.startsWith("react-hooks/") && !classicHookRules.has(rule))
        .map(rule => [rule, "off"])
)

const nextLink = {
    name: "next/link",
    message: "Use ~/components/Link, which never prefetches."
}

const radixOnProfileRoutes = [
    { name: "@radix-ui/react-select", message: "Use native <select> on profile/PGCR routes." },
    { name: "@radix-ui/react-tooltip", message: "Use the title attribute on profile/PGCR routes." },
    { name: "~/shad/select", message: "Use native <select> on profile/PGCR routes." },
    { name: "~/shad/tooltip", message: "Use the title attribute on profile/PGCR routes." },
    { name: "~/components/Tooltip", message: "Use the title attribute on profile/PGCR routes." }
]

const config = [
    { ignores: ["**/*.d.ts", ".next/**", ".open-next/**", "node_modules/**"] },
    ...nextCoreWebVitals,
    ...tseslint.configs.recommendedTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,
    {
        linterOptions: { reportUnusedDisableDirectives: "off" },
        languageOptions: {
            parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }
        },
        rules: {
            ...compilerRulesOff,
            "@typescript-eslint/consistent-type-imports": [
                "error",
                { prefer: "type-imports", fixStyle: "inline-type-imports" }
            ],
            "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
            "@typescript-eslint/require-await": "off",
            "@typescript-eslint/array-type": "off",
            "@typescript-eslint/consistent-type-definitions": "off",
            "@next/next/no-page-custom-font": "off",
            // New in Next 16; the two call sites leave the app on purpose with a full page load.
            "@next/next/no-location-assign-relative-destination": "off",
            "@typescript-eslint/unbound-method": "off",
            "@typescript-eslint/no-unsafe-enum-comparison": "off",
            "@typescript-eslint/no-misused-promises": "off",
            // Added or tightened by typescript-eslint 8; off until the existing code is moved over.
            "@typescript-eslint/only-throw-error": "off",
            "@typescript-eslint/no-base-to-string": "off",
            "@typescript-eslint/prefer-optional-chain": "off",
            "@typescript-eslint/prefer-nullish-coalescing": "off",
            "@typescript-eslint/no-unused-expressions": "off",
            "@typescript-eslint/no-unnecessary-type-assertion": "off",
            "no-restricted-imports": ["error", { paths: [nextLink] }],
            "no-restricted-globals": [
                "error",
                {
                    name: "localStorage",
                    message: "Use ~/lib/storage/safeStorage instead of localStorage directly."
                }
            ]
        }
    },
    {
        files: ["src/components/Link.tsx"],
        rules: { "no-restricted-imports": "off" }
    },
    {
        files: ["src/lib/storage/**/*.ts", "src/hooks/util/useLocalStorage.ts"],
        rules: { "no-restricted-globals": "off" }
    },
    {
        files: [
            "src/components/profile/**/*",
            "src/components/pgcr/**/*",
            "src/hooks/pgcr/**/*",
            "src/app/pgcr/**/*",
            "src/app/(profile)/**/*"
        ],
        rules: {
            "no-restricted-imports": ["error", { paths: [nextLink, ...radixOnProfileRoutes] }]
        }
    }
]

export default config
