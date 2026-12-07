import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), "utf8");
let css = read("theme-bundle.css");
// Only Rose Pine Light and Frappe are used as internal fallback palettes.
for (const unused of ["latte", "macchiato", "mocha", "mocha-old"]) {
  const pattern = new RegExp("^\\.theme-(?:light|dark)\\.ctp-" + unused +
    ", \\.ctp-" + unused + " \\.themed-color-wrapper > \\.theme-(?:light|dark) \\{[^}]*\\}\\s*", "gm");
  css = css.replace(pattern, "");
}
// Strip build-time comments but preserve quoted CSS strings and data URIs.
css = css.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\/\*[\s\S]*?\*\//g, (_, quoted) => quoted ?? " ");
css = css.replace(/^[ \t]+/gm, "").replace(/^\s*\n/gm, "");
const schema = JSON.parse(read("settings-schema.json"));
const defaults = JSON.parse(read("initial-settings.json"));
const header = `/* Custom Theme — GPL-3.0; modified 2026-12-07.
 * Based on AnuPpuccin by AnubisNekhet (https://github.com/AnubisNekhet/AnuPpuccin).
 * Original CSS copyright/license notices are retained in theme-bundle.css.
 * https://www.buymeacoffee.com/anubisnekhet
 * See LICENSE and THIRD_PARTY_NOTICES.md.
 */\n`;
const result = header + "const CT_BUNDLED_CSS=" + JSON.stringify(css) +
  ";\nconst CT_SCHEMAS=" + JSON.stringify(schema) +
  ";\nconst CT_INITIAL_SETTINGS=" + JSON.stringify(defaults) + ";\n" +
  read("plugin-wrapper.js");
fs.writeFileSync(path.join(root, "main.js"), result);
