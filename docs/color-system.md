# Realto – Final Colour System

> **Source of truth.** All colour tokens are defined as CSS custom properties in  
> `src/styles/globals.css` under `:root` (light) and `.dark` (dark).  
> They auto-switch with the `.dark` class — **no `dark:` Tailwind prefix needed** when using `var(--rt-*)`.

---

## 1. Token Reference

| Token name | CSS Variable | Light Hex | Dark Hex | Usage |
|---|---|---|---|---|
| Page Background | `--rt-bg-page` | `#ffffff` | `#0B162B` | Default page canvas |
| Section Background | `--rt-bg-section` | `#f8fafc` | `#0E1A30` | Secondary sections, subtle layering |
| Card / Surface | `--rt-bg-card` | `#ffffff` | `#14223A` | Cards, modals, containers |
| Elevated Surface | `--rt-bg-elevated` | `#f1f5f9` | `#192A45` | Dropdowns, popovers, floating menus |
| Input Background | `--rt-bg-input` | `#f8fafc` | `#101D33` | Search inputs, text fields, selects |
| Default Border | `--rt-border` | `#e6e9ed` | `#30415A` | Card and input outlines |
| Strong Border | `--rt-border-strong` | `#cbd5e1` | `#40536D` | Emphasised / search borders |
| Divider | `--rt-divider` | `#e2e8f0` | `#23344D` | Section / content dividers |
| Primary Text | `--rt-text-primary` | `#0D1931` | `#F5F7F6` | Headings, labels, numbers |
| Secondary Text | `--rt-text-secondary` | `#4b566b` | `#B4BFBA` | Descriptions, body copy |
| Tertiary / Meta | `--rt-text-tertiary` | `#626a78` | `#87938E` | Placeholders, metadata |
| Disabled Text | `--rt-text-disabled` | `#a9afba` | `#5F6A65` | Disabled controls only |
| Realto Green | `--rt-green` | `#0E9B00` | `#0E9B00` | Primary CTA, brand accents |
| Active Green | `--rt-green-active` | `#0FB500` | `#0FB500` | Hover, active, selected |
| Green Surface | `--rt-green-surface` | `#ebfbe6` | `#0A2A07` | Tag / chip backgrounds |
| Error | `--rt-error` | `#EF4444` | `#EF4444` | Error / destructive states |
| Warning | `--rt-warning` | `#F5A623` | `#F5A623` | Warning / caution states |

> **Important:** The navy surface family is intentional. Do not replace cards/containers with `bg-gray-*` or `bg-white` in dark mode.

---

## 2. How to Use

### In JSX / Tailwind (recommended)
Use Tailwind's arbitrary value syntax with the CSS variables:

```jsx
// Background
className="bg-[var(--rt-bg-card)]"
className="bg-[var(--rt-bg-elevated)]"

// Text
className="text-[var(--rt-text-primary)]"
className="text-[var(--rt-text-secondary)]"
className="text-[var(--rt-text-tertiary)]"

// Border
className="border border-[var(--rt-border)]"
className="border border-[var(--rt-border-strong)]"

// Brand
className="bg-[var(--rt-green)] text-white"           // CTA button
className="text-[var(--rt-green-active)]"             // Active icon
className="bg-[var(--rt-green-surface)]"              // Tag background
```

### In plain CSS
```css
.my-card {
  background: var(--rt-bg-card);
  border: 1px solid var(--rt-border);
  color: var(--rt-text-primary);
}
```

---

## 3. Legacy Aliases (for existing code)

These still work and map automatically:

| Legacy variable | Maps to |
|---|---|
| `--background` | `--rt-bg-page` |
| `--foreground` | `--rt-text-primary` |
| `--card` | `--rt-bg-card` |
| `--border` | `--rt-border` |
| `--muted` | `--rt-bg-section` |
| `--muted-foreground` | `--rt-text-tertiary` (light) / `--rt-text-secondary` (dark) |

---

## 4. What is Automatic (No Tailwind dark: needed)

Because all `--rt-*` variables redefine themselves under `.dark {}`, the following just work:

- `body` background and text colour
- All `h1–h4` heading colours
- All `input`, `textarea`, `select` backgrounds, text, borders and placeholder colours
- Scrollbar thumb colour
- Focus outline colour

You only need `dark:` Tailwind variants for elements that need **different layout or visibility** in dark mode (e.g. showing/hiding a different logo image).
