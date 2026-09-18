# Realto – Final Colour System

## 1. Dark Mode Colour Tokens

| Token | Hex | Final Usage |
|---|---|---|
| Page Background | `#0B162B` | Default website/app canvas (dark mode) |
| Section Background | `#0E1A30` | Secondary sections; subtle layering |
| Card / Surface | `#14223A` | Search containers, property cards, modal backgrounds |
| Elevated Surface | `#192A45` | Dropdowns, popovers, floating menus |
| Input Background | `#101D33` | Search inputs, text fields, select boxes |
| Default Border / Stroke | `#30415A` | Normal card and input outlines |
| Strong Border / Stroke | `#40536D` | Search containers, emphasised borders |
| Divider | `#23344D` | Section and content dividers |
| Primary Text | `#F5F7F6` | Headings, important labels, numbers |
| Secondary Text | `#B4BFBA` | Descriptions, supporting copy |
| Tertiary / Metadata | `#87938E` | Placeholders, metadata and helper text |
| Disabled Text | `#5F6A65` | Disabled controls only |
| Realto Green | `#0E9B00` | Primary brand CTA and main accents |
| Active / Hover Green | `#0FB500` | Hover, active, selected, highlights |
| Green Surface | `#0A2A07` | Selected/success/brand-highlight backgrounds |
| Error | `#EF4444` | Error and destructive states |
| Warning | `#F5A623` | Warning and caution states |

> **Important:** The navy surface family is intentional. Do not replace cards/search containers with a generic `bg-gray-*` or `bg-white` in dark mode.

---

## 2. Light Mode Colour Tokens

> Light mode uses standard white/slate scale. Cards use `bg-white` with `border-slate-100`. 
> Primary green remains `#0E9B00` / `#0FB500` across both modes.

---

## 3. Quick Reference – Tailwind Arbitrary Values

```css
/* Backgrounds */
bg-[#0B162B]   /* Page Background */
bg-[#0E1A30]   /* Section Background */
bg-[#14223A]   /* Card / Surface */
bg-[#192A45]   /* Elevated Surface */
bg-[#101D33]   /* Input Background */

/* Borders */
border-[#30415A]   /* Default Border */
border-[#40536D]   /* Strong Border */
divide-[#23344D]   /* Divider */

/* Text */
text-[#F5F7F6]   /* Primary Text */
text-[#B4BFBA]   /* Secondary Text */
text-[#87938E]   /* Tertiary / Metadata */
text-[#5F6A65]   /* Disabled Text */

/* Brand */
text-[#0E9B00]   /* Realto Green */
bg-[#0E9B00]     /* Realto Green BG */
text-[#0FB500]   /* Active / Hover Green */
bg-[#0A2A07]     /* Green Surface */

/* States */
text-[#EF4444]   /* Error */
text-[#F5A623]   /* Warning */
```
