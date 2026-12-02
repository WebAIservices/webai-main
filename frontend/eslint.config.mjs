import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Frontend/backend boundary: data access, secrets and email belong to backend.
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "resend", message: "Email is sent by the API (backend)." },
            { name: "@supabase/supabase-js", allowTypeImports: true, message: "Use the API, or @supabase/ssr for the user's own session only." },
          ],
          patterns: [
            { group: ["@agency/backend", "@agency/backend/*", "**/backend/**"], message: "The web app talks to the API over HTTP only." },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
