import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";
import { demosAwaitingRedesign } from "./docs/tests/demosAwaitingRedesign.ts";

export default defineConfig(
  { ignores: ["dist", "coverage", "docs/build", "docs/.docusaurus"] },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  reactHooks.configs.flat.recommended,
  {
    // Demos look alike because they style themselves only with the shared blocks' classes.
    // An inline style may only pass a runtime value to that CSS, as a custom property.
    files: ["docs/src/demos/*.tsx", "docs/src/components/**/*.tsx"],
    ignores: [
      "docs/src/**/*.test.tsx",
      ...demosAwaitingRedesign.map((hook) => `docs/src/demos/${hook}.tsx`),
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...[
          "JSXAttribute[name.name='style'] > JSXExpressionContainer > :not(ObjectExpression)",
          "JSXAttribute[name.name='style'] ObjectExpression > SpreadElement",
          "JSXAttribute[name.name='style'] ObjectExpression > Property[key.type!='Literal']",
          "JSXAttribute[name.name='style'] ObjectExpression > Property[key.type='Literal']:not([key.value=/^--/])",
        ].map((selector) => ({
          selector,
          message:
            "Style a demo with the blocks in docs/src/components/demo and their CSS classes. An inline style may only set a CSS custom property (--name) that the CSS reads.",
        })),
      ],
    },
  },
);
