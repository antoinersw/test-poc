// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format

import { config } from "@clean-starter/eslint-config/react-internal";

/** @type {import("eslint").Linter.Config[]} */
export default [
  { ignores: ["storybook-static/**", "dist/**"] },
  ...config,
];
