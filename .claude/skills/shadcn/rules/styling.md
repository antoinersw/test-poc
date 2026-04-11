# Styling & Customization

See [customization.md](../customization.md) for theming, CSS variables, and adding custom colors.

## Contents

- Token-only colors (no hardcoded colors)
- Semantic colors
- Built-in variants first
- className for layout only
- No space-x-* / space-y-*
- Prefer size-* over w-* h-* when equal
- Prefer truncate shorthand
- No manual dark: color overrides
- Use cn() for conditional classes
- No manual z-index on overlay components

---

## Token-only colors (no hardcoded colors)

**All color-related utilities must map to theme tokens** (shadcn/CSS variables). Use semantic classes such as `bg-primary`, `text-foreground`, `border-border`, `ring-ring`, `text-muted-foreground`, and chart/sidebar tokens when the theme defines them.

**Do not use:**

- **Palette steps** — e.g. `bg-blue-500`, `text-gray-600`, `border-slate-200`, `from-indigo-500`, `text-emerald-600`.
- **Arbitrary color values** — e.g. `bg-[#0f172a]`, `text-[rgb(15,23,42)]`, `border-[hsl(...)]`, `from-[#fff]`, `via-[var(--x)]` when `--x` is an ad-hoc one-off not part of the design tokens.
- **`dark:` with raw palette or arbitrary colors** — e.g. `dark:bg-zinc-900`; use semantic tokens instead (they already switch with the theme).

If the UI needs a color that is not in the default theme, **add a named CSS variable and wire it in `tailwind.config` / `@theme`**, then use the generated utility (see [customization.md](../customization.md)). Do not pick a one-off hex or Tailwind hue in JSX.

**Incorrect:**

```tsx
<div className="bg-blue-500 text-white border-slate-300">
  <p className="text-gray-600">Secondary</p>
  <div className="bg-[#1e293b] text-[#f8fafc]" />
</div>
```

**Correct:**

```tsx
<div className="bg-primary text-primary-foreground border-border">
  <p className="text-muted-foreground">Secondary</p>
  <div className="bg-card text-card-foreground" />
</div>
```

---

## Semantic colors

Follow **Token-only colors** above. Typical pairs: `bg-primary` / `text-primary-foreground`, `bg-secondary` / `text-secondary-foreground`, `bg-muted` / `text-muted-foreground`, `bg-destructive` / `text-destructive-foreground`, `bg-card` / `text-card-foreground`, `bg-background` / `text-foreground`.

---

## No raw color values for status/state indicators

For positive, negative, or status indicators, use Badge variants, semantic tokens like `text-destructive`, or **new theme tokens** (CSS variables) — never palette steps or arbitrary colors.

**Incorrect:**

```tsx
<span className="text-emerald-600">+20.1%</span>
<span className="text-green-500">Active</span>
<span className="text-red-600">-3.2%</span>
```

**Correct:**

```tsx
<Badge variant="secondary">+20.1%</Badge>
<Badge>Active</Badge>
<span className="text-destructive">-3.2%</span>
```

If you need a success/positive color that doesn't exist as a semantic token, use a Badge variant or ask the user about adding a custom CSS variable to the theme (see [customization.md](../customization.md)).

---

## Built-in variants first

**Incorrect:**

```tsx
<Button className="border border-input bg-transparent hover:bg-accent">
  Click me
</Button>
```

**Correct:**

```tsx
<Button variant="outline">Click me</Button>
```

---

## className for layout only

Use `className` for layout (e.g. `max-w-md`, `mx-auto`, `mt-4`), **not** for overriding component colors or typography with hardcoded colors. To change colors, use **only** semantic token utilities (`bg-primary`, `text-muted-foreground`, …), built-in variants, or new tokens in the theme.

**Incorrect:**

```tsx
<Card className="bg-blue-100 text-blue-900 font-bold">
  <CardContent>Dashboard</CardContent>
</Card>
```

**Correct:**

```tsx
<Card className="max-w-md mx-auto">
  <CardContent>Dashboard</CardContent>
</Card>
```

To customize a component's appearance, prefer these approaches in order:
1. **Built-in variants** — `variant="outline"`, `variant="destructive"`, etc.
2. **Semantic color tokens** — `bg-primary`, `text-muted-foreground`.
3. **CSS variables** — define custom colors in the global CSS file (see [customization.md](../customization.md)).

---

## No space-x-* / space-y-*

Use `gap-*` instead. `space-y-4` → `flex flex-col gap-4`. `space-x-2` → `flex gap-2`.

```tsx
<div className="flex flex-col gap-4">
  <Input />
  <Input />
  <Button>Submit</Button>
</div>
```

---

## Prefer size-* over w-* h-* when equal

`size-10` not `w-10 h-10`. Applies to icons, avatars, skeletons, etc.

---

## Prefer truncate shorthand

`truncate` not `overflow-hidden text-ellipsis whitespace-nowrap`.

---

## No manual dark: color overrides

Use semantic tokens — they handle light/dark via CSS variables. `bg-background text-foreground` not `bg-white dark:bg-gray-950`, and not any `dark:*` pair that uses palette steps or arbitrary colors.

---

## Use cn() for conditional classes

Use the `cn()` utility from the project for conditional or merged class names. Don't write manual ternaries in className strings.

**Incorrect:**

```tsx
<div className={`flex items-center ${isActive ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
```

**Correct:**

```tsx
import { cn } from "@/lib/utils"

<div className={cn("flex items-center", isActive ? "bg-primary text-primary-foreground" : "bg-muted")}>
```

---

## No manual z-index on overlay components

`Dialog`, `Sheet`, `Drawer`, `AlertDialog`, `DropdownMenu`, `Popover`, `Tooltip`, `HoverCard` handle their own stacking. Never add `z-50` or `z-[999]`.
