# UI Coding Standards

## Component Library

**Only shadcn/ui components are permitted in this project.** No custom UI components should be created under any circumstances.

- Install components via `npx shadcn@latest add <component>`
- Use components exactly as provided by shadcn/ui — do not wrap them in custom abstractions
- Do not create `components/ui/` files manually; always use the shadcn CLI to add components
- If a layout or composition is needed, assemble it directly from existing shadcn/ui primitives at the call site

## Date Formatting

All date formatting must use [date-fns](https://date-fns.org/). No other date library or manual formatting is permitted.

### Required Format

Dates must be displayed in the following format: **1st Sept 2025**

Examples:
- `1st Sept 2025`
- `2nd Aug 2025`
- `3rd Jan 2026`
- `4th Jun 2024`

### Implementation

Use the `do MMM yyyy` format string with `date-fns/format`:

```ts
import { format } from "date-fns"

format(date, "do MMM yyyy")
// → "1st Sept 2025"
```
