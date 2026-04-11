# Agent configuration

TanStack Intent maps tasks to packaged skills. In this monorepo, `@clean-starter/tansack` depends on TanStack Router, TanStack Query, and `@trpc/tanstack-react-query`; skill files resolve from `apps/tansack/node_modules/…`.

<!-- intent-skills:start -->
# Skill mappings - when working in these areas, load the linked skill file into context.
skills:
  - task: "TanStack Router in apps/tansack — route trees, createRoute, createRootRoute, addChildren, Register, matching, route ordering, file naming"
    load: "apps/tansack/node_modules/@tanstack/router-core/skills/router-core/SKILL.md"
  - task: "Route loaders, pending/error UI, SWR-style caching, router context, invalidation, deferred data in TanStack Router"
    load: "apps/tansack/node_modules/@tanstack/router-core/skills/router-core/data-loading/SKILL.md"
  - task: "Navigation — Link, useNavigate, preloading, scroll restoration, blockers, MatchRoute"
    load: "apps/tansack/node_modules/@tanstack/router-core/skills/router-core/navigation/SKILL.md"
  - task: "Router TypeScript — Register, getRouteApi, Link/navigation narrowing, shared components"
    load: "apps/tansack/node_modules/@tanstack/router-core/skills/router-core/type-safety/SKILL.md"
  - task: "TanStack Router bundler plugin — Vite/Webpack/Rspack, route generation, autoCodeSplitting, routesDirectory"
    load: "apps/tansack/node_modules/@tanstack/router-plugin/skills/router-plugin/SKILL.md"
  - task: "Programmatic route trees — virtualRouteConfig, rootRoute, layout, physical, defineVirtualSubtreeConfig"
    # To load this skill, run from apps/tansack: npx @tanstack/intent@latest list (see @tanstack/virtual-file-routes); path may be under .pnpm — use listed path.
  - task: "tRPC + TanStack React Query in apps/tansack — createTRPCContext, TRPCProvider, useTRPC, queryOptions/mutationOptions, invalidation with queryClient.invalidateQueries, inferInput/inferOutput"
    load: "apps/tansack/node_modules/@trpc/tanstack-react-query/skills/react-query-setup/SKILL.md"
  - task: "Migrate tRPC from @trpc/react-query (classic) to @trpc/tanstack-react-query — codemod, options factories, invalidateQueries"
    load: "apps/tansack/node_modules/@trpc/tanstack-react-query/skills/react-query-classic-migration/SKILL.md"
<!-- intent-skills:end -->
