import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [".next/**", "out/**", "build/**", "coverage/**", "lib/generated/**", "next-env.d.ts"],
  },
  {
    rules: {
      "no-console": "off",
      "@typescript-eslint/no-explicit-any": "off",
      // New in eslint-plugin-react-hooks 7. The flagged effects load data on
      // mount, which is fine here; kept visible as warnings.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
];

export default config;
