import type { StorybookConfig } from '@storybook/react-vite';
import tailwindcss from '@tailwindcss/vite';

import { dirname, resolve } from "path"

import { fileURLToPath } from "url"

const storybookDir = dirname(fileURLToPath(import.meta.url))
const packageRoot = resolve(storybookDir, "..")

/**
* This function is used to resolve the absolute path of a package.
* It is needed in projects that use Yarn PnP or are set up within a monorepo.
*/
function getAbsolutePath(value: string) {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)))
}
const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    getAbsolutePath('@chromatic-com/storybook'),
    getAbsolutePath('@storybook/addon-vitest'),
    getAbsolutePath('@storybook/addon-a11y'),
    getAbsolutePath('@storybook/addon-docs')
  ],
  "framework": getAbsolutePath('@storybook/react-vite'),
  viteFinal: async (viteConfig) => {
    const plugins = viteConfig.plugins ?? [];
    const hasTailwind = plugins.some(
      (p) =>
        Boolean(p) &&
        typeof p === "object" &&
        "name" in p &&
        (p as { name?: string }).name === "@tailwindcss/vite",
    );
    if (!hasTailwind) {
      viteConfig.plugins = [...plugins, tailwindcss()];
    }
    viteConfig.resolve = viteConfig.resolve ?? {};
    const existingAlias = viteConfig.resolve.alias;
    const aliasArray = Array.isArray(existingAlias)
      ? [...existingAlias]
      : typeof existingAlias === "object" && existingAlias !== null
        ? Object.entries(existingAlias).map(([find, replacement]) => ({ find, replacement }))
        : [];
    // `@` must not steal `@/lib/*` (would resolve to missing `src/lib/...`).
    const srcRoot = resolve(packageRoot, "src")
    viteConfig.resolve.alias = [
      { find: "@/lib", replacement: resolve(packageRoot, "src/lib") },
      { find: "@lib", replacement: resolve(packageRoot, "src/lib") },
      { find: "@ui", replacement: resolve(packageRoot, "src/components/ui") },
      { find: /^@\/(?!lib\/)(.+)$/, replacement: `${srcRoot}/$1` },
      ...aliasArray,
    ];
    return viteConfig;
  },
};
export default config;