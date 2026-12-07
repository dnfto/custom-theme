# Custom Theme

[한국어](README.ko.md)

A standalone appearance plugin for Obsidian with five light and dark palettes, custom typography, visual color selection, and workspace layout controls.

## Themes

| Light | Dark |
| --- | --- |
| pastel pink light | bnw dark |
| bnw light | pastel blue dark |
| pastel blue light | |

Go to **Settings → Custom Theme** to select a light and a dark preset. Obsidian's normal light/dark appearance setting decides which preset is active.

For consistent results, select the Default appearance theme and disable other theme-specific snippets that overlap with this plugin. Custom Theme does not enable or disable other plugins or change your selected appearance theme on your behalf.

## Customization

- Separate fonts for the main text, interface, code, reading/source/live preview, and H1–H6. Choose a font preset or enter a custom CSS font-family list.
- A unified color picker with a permanent theme default, fixed standard colors, theme palette slots, custom HEX/RGB/RGBA colors, and a locally saved history of up to 48 recently applied colors.
- Independent light and dark palettes, frame colors, note backgrounds, heading colors and sizes, text decorations, and table styling.
- Adjustable desktop and mobile typography, and collapsible layout settings which are rendered on demand.
- No dependency on a separate appearance-management plugin.

The included font stacks use locally installed fonts and system fallbacks. To get the original multilingual typography, install D2Coding, RIDIBatang, Bebas Neue, and Rampart One on your device as appropriate. Custom Theme does not download fonts.

## Installation

### Manual installation

Download the three assets from a [GitHub release](https://github.com/dnfto/custom-theme/releases), place them in your vault's `.obsidian/plugins/custom-theme/` directory, and enable **Custom Theme** in Community plugins.

- `main.js`
- `manifest.json`
- `styles.css`

The plugin stores its settings and color history in the vault's own plugin data file. No account, telemetry, background network requests, or external storage is required. Custom font names and user-provided CSS values can reference resources that you explicitly choose; the shipped defaults use only local resources.

### Community directory

This repository is prepared for submission to the [Obsidian Community directory](https://community.obsidian.md/). GitHub availability is not a guarantee of official directory approval.

## Development

Node.js 20 or later is recommended. There are no npm dependencies.

```sh
npm ci
npm run build
npm test
```

- `theme-bundle.css`: editable appearance rules, including the upstream CSS notices.
- `settings-schema.json`: settings definitions.
- `initial-settings.json`: shipped preset defaults, not a user's saved history.
- `plugin-wrapper.js`: native settings and color-picker controller.
- `build.mjs`: deterministic build of the standalone `main.js`.
- `test.cjs`: lifecycle, settings, custom colors, history, and cleanup checks.

The plugin is built against the shipped static assets and requires no build tools inside Obsidian.

## Credits and license

Custom Theme uses adapted CSS from [AnuPpuccin](https://github.com/AnubisNekhet/AnuPpuccin) by AnubisNekhet, under GPL-3.0. Original copyright notices are preserved in the editable stylesheet.

Support the original theme author: https://www.buymeacoffee.com/anubisnekhet.

The native settings controller is an independent implementation inspired by [Style Settings](https://github.com/community-archive/obsidian-style-settings) by mgmeyers. No Style Settings runtime, external color library, or remote font asset is bundled.

See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for attribution.
