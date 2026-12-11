# Changelog

## 1.4.1

- Match Pastel Blue Light and Dark frame defaults to #a4cbde.
- Match titlebar and lower split tab strips to the frame in all presets.
- Match Pastel Pink and Pastel Blue ribbon edges to the frame.

## 1.4.0

- Add separate mobile light and dark theme selections with a shared desktop fallback.
- Unify BNW frame colors and brighten inactive tab titles and ribbon icons.
- Match active tab titles to the main text color.
- Refine BNW note backgrounds to #f0f0f0 (light) and #252525 (dark).

## 1.3.4

- Set BNW Light and Pastel Blue Light default highlight to #7db7d4.
- Set Pastel Blue Light palette color 12 to #7db7d4.
- Match its default H2 color to Pastel Pink Light (#7599bd).

## 1.3.3

- Remove external URLs from CSS; load selected missing fonts through the plugin using requestUrl and FontFace.
- Add an option to disable automatic webfont loading while retaining explicit offline font downloads.
- Remove redundant CSS declarations without changing the final styles.
- Build, attest and publish release assets through GitHub Actions.

## 1.3.2

- Fix BNW point-color links inside rendered callouts, including internal, unresolved, aliased and external links.
- Keep Reading, Live Preview and Source link colors consistent in both BNW variants.

## 1.3.1

- Fix a settings-window freeze on Obsidian 1.15.1 caused by asynchronous font-cache status updates.
- Lazily render font settings and optional download controls; use synchronous cache state and notices.

## 1.3.0

- Default to monochrome BNW Light and Dark, with independent optional point colors.
- Match bold, italic, links and highlights across Reading, Live Preview and Source.
- Improve Git Vault Sync status visibility and BNW Light inactive tab titles.
- Keep the note view header visible by default and hide empty settings groups.
- Restore on-demand webfont loading, add device-local optional offline font downloads and fix per-mode typography.

## 1.2.0

- First public release of Custom Theme.
- Five light/dark presets with independent palette and typography options.
- Native color picker with permanent defaults, theme swatches, direct color entry, and local color history.
- Lightweight, dependency-free settings controller.
- Local-only font fallbacks; no automatic changes to other plugins or selected themes.
