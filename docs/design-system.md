# Design system

**Figma file:** https://www.figma.com/design/ZZhPyPQWDfSXiX86nfO8SH/GDG-Portal-Design
**Figma page:** `Design system`

## Colour system

Use semantic tokens rather than raw colour values in application components. Light values are the defaults; add the `dark` class to the document root to activate the dark palette.

| Token               | Light     | Dark      |
| ------------------- | --------- | --------- |
| Primary action      | `#232323` | `#EAEAEA` |
| Primary hover       | `#3D3D3D` | `#FFFFFF` |
| On primary          | `#FFFFFF` | `#232323` |
| Focus               | `#285AC7` | `#9FBBFF` |
| Canvas              | `#F7F7F7` | `#181818` |
| Surface             | `#FFFFFF` | `#232323` |
| Subtle surface      | `#F3F3F3` | `#2D2D2D` |
| Divider             | `#CFCFCF` | `#494949` |
| Control outline     | `#767676` | `#929292` |
| Text                | `#232323` | `#F5F5F5` |
| Muted text          | `#585858` | `#C9C9C9` |
| Disabled background | `#EEEEEE` | `#363636` |
| Disabled text       | `#676767` | `#B7B7B7` |
| Scrim               | `#D8D8D8` | `#111111` |
| Success surface     | `#EAF5ED` | `#193529` |
| Success text        | `#205C37` | `#A5E3B8` |
| Warning surface     | `#FCF2D9` | `#3A2B14` |
| Warning text        | `#684800` | `#F6D58C` |
| Danger surface      | `#FBEDEE` | `#3C2225` |
| Danger text         | `#94252B` | `#FFB0B4` |
| Danger action       | `#A12732` | `#FFAAA9` |
| Danger hover        | `#801C26` | `#FFC4C1` |
| On danger           | `#FFFFFF` | `#371014` |

## Typography

| Use             | Size / line height | Weight |
| --------------- | -----------------: | -----: |
| Page heading    |         32 / 44 px |    700 |
| Section heading |         17 / 23 px |    600 |
| Body            |         14 / 19 px |    400 |
| Small label     |         12 / 17 px |    600 |
| Table text      |         13 / 18 px |    500 |
| Metric          |         25 / 35 px |    700 |
| Status label    |         11 / 15 px |    600 |
| Metadata        |         12 / 17 px |    400 |
| Control label   |         13 / 18 px |    600 |

The application font stack starts with Inter and falls back to system sans-serif fonts.

## Components and states

- **Buttons:** primary, secondary, tertiary, destructive; default, hover, disabled, and loading.
- **Inputs:** text, password, dropdown, checkbox; default, focused, error, and disabled.
- **Cards:** dashboard statistic, information/announcement, and event.
- **Tables:** task/status rows, status labels (To do, In review, Completed, Due soon, Overdue), pagination, and empty state.
- **Modals:** confirmation, form, and blocking alert. Interactive modal implementations must provide focus management and keyboard behavior.

The stylesheet provides starter utility classes for common button, input, card, table, status, and modal surfaces. These are foundations for feature teams to reuse and extend.

## Accessibility

The palette is designed around WCAG contrast targets: at least 4.5:1 for normal text and 3:1 for relevant non-text controls and focus indicators. A repeatable token-pair audit is provided at `scripts/contrast-audit.mjs`. Run it from the repository root with `node scripts/contrast-audit.mjs`. It checks 17 foreground/background combinations in each theme. Always verify actual foreground/background combinations in the rendered component, including states, before shipping a screen.

## Tailwind CSS v4 integration

`client/src/index.css` defines semantic tokens in `@theme`, including names used by the app shell: `bg-neutral-canvas`, `bg-neutral-surface`, `bg-primary-action`, `text-primary-on-action`, `text-neutral-text`, `text-neutral-muted`, `border-neutral-divider`, `text-page-heading`, `text-section-heading`, `text-body`, and `text-small-label`.

Dark mode uses the `.dark` class on the document root. Keep token names stable across app-shell and feature branches so page components can share the same utilities.
