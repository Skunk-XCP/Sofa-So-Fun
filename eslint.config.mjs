import parser from "@typescript-eslint/parser";
import plugin from "@typescript-eslint/eslint-plugin";
export default [
  { ignores: ["**/build/**", "**/.react-router/**"] },
  { files: ["**/*.{ts,tsx}"], languageOptions: { parser }, plugins: { "@typescript-eslint": plugin }, rules: { "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }] } },
];
