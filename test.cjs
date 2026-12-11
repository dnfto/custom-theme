/* Local lifecycle and settings integration test: no Obsidian process or vault writes. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("node:assert/strict");
const root = __dirname;
const initial = JSON.parse(fs.readFileSync(path.join(root,"initial-settings.json"),"utf8"));
const source = fs.readFileSync(path.join(root,"main.js"),"utf8");
const theme = fs.readFileSync(path.join(root,"theme-bundle.css"),"utf8");

function node(tag) {
  const children = [];
  const classes = new Set();
  const el = {
    tagName: tag, children, style: {}, textContent: "", innerText: "",
    classList: {add: (...xs)=>xs.forEach(x=>classes.add(x)),remove:(...xs)=>xs.forEach(x=>classes.delete(x)),contains:x=>classes.has(x)},
    setAttribute(){}, appendChild(child){child.parentNode=this;children.push(child);return child;},
    insertBefore(child, before){child.parentNode=this; const i=children.indexOf(before); if(i<0)children.push(child);else children.splice(i,0,child); return child;},
    remove(){if(this.parentNode){const a=this.parentNode.children;const i=a.indexOf(this);if(i>=0)a.splice(i,1);this.parentNode=null;}},
    createDiv(cls){const d=node("div"); for(const c of cls.split(" "))d.classList.add(c);return this.appendChild(d);},
    get className(){return [...classes].join(" ");},
    get nextSibling(){return this.parentNode?.children[this.parentNode.children.indexOf(this)+1]||null;}
  };
  return el;
}
const head=node("head"),body=node("body"),anchor=head.appendChild(node("style"));
const document={head,body,createElement:node,getElementsByTagName:(name)=>name==="head"?[head]:[],
  get styleSheets(){const sheets=head.children.filter(x=>x.tagName==="style").map(ownerNode=>({ownerNode})); sheets.item=i=>sheets[i];return sheets;}};
let saved=JSON.parse(JSON.stringify(initial));
let legacyDisabled=false;
const legacy={debounceTimer:0};
const plugins={enabledPlugins:new Set(["obsidian-style-settings"]),plugins:{"obsidian-style-settings":legacy},
  async disablePluginAndSave(id){legacyDisabled=true;delete this.plugins[id];this.enabledPlugins.delete(id);},
  async enablePluginAndSave(id){this.enabledPlugins.add(id);}};
const css={theme:"AnuPpuccin",styleEl:anchor,enabledSnippets:new Set(["theme","fonts","code-block","dataview","presentation","table","unrelated"]),
  setTheme(v){this.theme=v;},setCssEnabledStatus(n,v){if(v)this.enabledSnippets.add(n);else this.enabledSnippets.delete(n);},async loadTheme(){},async loadSnippets(){}};
const events=new Map();
const workspace={on(name,cb){let a=events.get(name)||[];a.push(cb);events.set(name,a);return {name,cb};},
  trigger(name,...args){for(const cb of events.get(name)||[])cb(...args);},
  onLayoutReady(cb){cb();},getLeavesOfType(){return [];},detachLeavesOfType(){}};
const fontCache=new Map(), dirs=new Set();
const adapter={async exists(p){return fontCache.has(p)||dirs.has(p);},async mkdir(p){dirs.add(p);},async readBinary(p){return fontCache.get(p);},async writeBinary(p,v){fontCache.set(p,v);}};
const app={plugins,customCss:css,workspace,vault:{adapter,configDir:".obsidian"},commands:{removeCommand(){}}};
const activeFonts=new Set();document.fonts=activeFonts;
class FakeFontFace {constructor(family,bytes,opts){this.family=family;this.bytes=bytes;this.opts=opts;}async load(){return this;}}
let fontRequests=0;
const requestUrl=async()=>{fontRequests++;return {status:200,arrayBuffer:new Uint8Array([119,79,70,50]).buffer};};
const Base=class{};
class Plugin extends Base {
  constructor(){super();this.app=app;this.cleanups=[];this.manifest={id:"custom-theme"};}
  async loadData(){return JSON.parse(JSON.stringify(saved));} async saveData(v){saved=JSON.parse(JSON.stringify(v));}
  addSettingTab(){}
  registerView(){}
  addCommand(c){return c;}
  registerEvent(ref){this.cleanups.push(()=>{const a=events.get(ref.name);const i=a.indexOf(ref.cb);if(i>=0)a.splice(i,1);});}
  register(cb){this.cleanups.push(cb);}
}
const obsidian=new Proxy({requestUrl,Plugin,PluginSettingTab:Base,Component:Base,ItemView:Base,Modal:Base,Notice:Base},{get:(o,k)=>o[k]||Base});
const ctx={module:{exports:{}},exports:{},require:id=>id==="obsidian"?obsidian:require(id),console,FontFace:FakeFontFace,DataView,
  localStorage:{getItem(){return null}},document,navigator:{language:"en"},setTimeout,clearTimeout,
  getComputedStyle(){return {getPropertyValue(){return "";}}}};
ctx.window=ctx; ctx.self=ctx; ctx.globalThis=ctx; ctx.activeWindow=ctx;

vm.runInNewContext(source,ctx);
const CustomTheme=ctx.module.exports;
(async()=>{
 const plugin=new CustomTheme();
 await plugin.onload();
 assert.equal(legacyDisabled,false);
 assert.equal(css.theme,"AnuPpuccin");
 assert.deepEqual([...css.enabledSnippets],["theme","fonts","code-block","dataview","presentation","table","unrelated"]);
 assert.equal(plugin.settingsList.length,3);
 const [themes]=plugin.settingsList,manager=plugin.settingsManager;
 // BNW light/dark point colors are independent and off by default.
 for(const mode of ["light","dark"])assert.equal(body.classList.contains("ct-bnw-"+mode+"-points"),false);
 manager.setSetting(themes.id,"ct-bnw-light-points",true);
 assert.equal(body.classList.contains("ct-bnw-light-points"),true);
 assert.equal(body.classList.contains("ct-bnw-dark-points"),false);
 manager.setSetting(themes.id,"ct-bnw-dark-points",true);
 assert.equal(body.classList.contains("ct-bnw-dark-points"),true);
 manager.clearSetting(themes.id,"ct-bnw-light-points");
 manager.clearSetting(themes.id,"ct-bnw-dark-points");
 for(const mode of ["light","dark"])assert.equal(body.classList.contains("ct-bnw-"+mode+"-points"),false);

 const light=themes.settings.find(x=>x.id==="catppuccin-theme-extended");
 const dark=themes.settings.find(x=>x.id==="catppuccin-theme-dark-extended");
 assert.equal(light.options.length,3);assert.equal(dark.options.length,2);
 assert.equal(light.options[0].label,"pastel pink light");
 for(const field of [light,dark])for(const o of field.options){
   manager.setSetting(themes.id,field.id,o.value);
   assert.equal(body.classList.contains(o.value),true);
   for(const other of field.options.filter(x=>x.value!==o.value))assert.equal(body.classList.contains(other.value),false);
 }
 assert.ok(manager.styleTag.textContent.includes("--ct-h1-size:24px"));
 assert.ok(manager.styleTag.textContent.includes("--ct-notion-dark-frame:70,70,70"));
 manager.setSetting("anuppuccin-theme-settings","ct-h1-size",30);
 manager.setSetting("custom-theme-details","ct-notion-dark-frame","#505050");
 manager.setSetting("custom-theme-details","ct-interface-font",'"Menlo", monospace');
 assert.ok(manager.styleTag.textContent.includes("--ct-h1-size:30px"));
 assert.ok(manager.styleTag.textContent.includes("--ct-notion-dark-frame:80,80,80"));
 assert.ok(manager.styleTag.textContent.includes('--ct-interface-font:"Menlo", monospace'));
 manager.clearSetting("custom-theme-details","ct-interface-font");
 assert.ok(!manager.styleTag.textContent.includes("--ct-interface-font:"));
 manager.setSetting("anuppuccin-theme-settings","ctp-custom-blue","#abcdef","dark");
 assert.ok(manager.styleTag.textContent.includes("body.theme-dark.css-settings-manager{--ct-global-slot-13:171,205,239;"));
 manager.setSetting(themes.id,light.id,"ctp-nord-light");
 assert.equal(body.classList.contains("ctp-nord-light"),false);
 assert.equal(body.classList.contains("ctp-notion-light"),true);
 manager.setSetting("anuppuccin-theme-settings","anp-h1-color-custom","color:#0055aa");
 assert.equal(body.classList.contains("ct-color-custom-h1"),true);
 assert.ok(manager.styleTag.textContent.includes("--ct-choice-h1:rgb(0,85,170)"));
 manager.rememberColor("#0055AA");manager.rememberColor("#ff0000");manager.rememberColor("#0055aa");
 assert.equal(JSON.stringify(manager.colorHistory()),'["#0055aa","#ff0000"]');
 manager.setSetting("anuppuccin-theme-settings","anp-highlight-custom","color:rgba(10,20,30,0.5)");
 assert.ok(manager.styleTag.textContent.includes("--ct-choice-highlight:rgba(10,20,30,0.5)"));
 manager.setSetting("anuppuccin-theme-settings","anp-h1-color-custom","ct-h1-theme-default");
 assert.equal(body.classList.contains("ct-color-custom-h1"),false);
 assert.equal(body.classList.contains("ct-h1-theme-default"),true);
 await manager.save();
 assert.equal(JSON.stringify(saved.__colorHistory),'["#0055aa","#ff0000"]');
 assert.equal(fontRequests,0);
 assert.equal(vm.runInNewContext('effectiveTheme({...CT_INITIAL_SETTINGS,[LIGHT_KEY]:"ctp-notion-light",[MOBILE_KEYS[LIGHT_KEY]]:"ctp-atom-light"},LIGHT_KEY,true)',ctx),"ctp-atom-light");
 assert.equal(vm.runInNewContext('effectiveTheme({...CT_INITIAL_SETTINGS,[LIGHT_KEY]:"ctp-notion-light",[MOBILE_KEYS[LIGHT_KEY]]:"ctp-atom-light"},LIGHT_KEY,false)',ctx),"ctp-notion-light");
 assert.equal(vm.runInNewContext('effectiveTheme({...CT_INITIAL_SETTINGS,[DARK_KEY]:"ctp-notion-dark",[MOBILE_KEYS[DARK_KEY]]:"none"},DARK_KEY,true)',ctx),"ctp-notion-dark");
 const pack=vm.runInNewContext("FONT_DOWNLOADS[0]",ctx);
 await plugin.downloadFontPack(pack);
 assert.equal(fontRequests,1);assert.equal(activeFonts.size,2);assert.equal(await plugin.fontPackCached(pack),true);
 await plugin.downloadFontPack(pack);assert.equal(fontRequests,1);
 // Auto-loaded fonts are memory-only and can be disabled.
 plugin.hasLocalFont=async()=>false;
 manager.setSetting("custom-theme-details","ct-auto-webfonts",false);
 await plugin.loadAutomaticFonts();assert.equal(fontRequests,1);
 manager.setSetting("custom-theme-details","ct-auto-webfonts",true);
 await plugin.loadAutomaticFonts();assert.equal(fontRequests,5);
 assert.equal(plugin.fontFiles.size,5);assert.equal(plugin.cachedFontFiles.size,1);
 assert.equal(fontCache.size,1);

 // Regression: preserve the pre-plugin webfont declarations, plus per-mode
 // and heading font mappings. Persistent downloads are an opt-in supplement.
 const bundled=plugin.customThemeStyle.textContent;
 assert.ok(!/url\(\s*["']?https?:/i.test(bundled));
 assert.ok(bundled.includes('font-family: "RIDIBatang-subset"'));
 assert.ok(bundled.includes("--font-text: var(--ct-editor-font, var(--vault-text-font))"));
 assert.ok(bundled.includes("font-family: var(--h2-font, var(--vault-text-font)) !important"));
 // Font download rows must never asynchronously mutate Setting descriptions.
 const tabSource=vm.runInNewContext("CustomThemeTab.prototype.renderFontDownloads.toString()",ctx);
 assert.ok(!tabSource.includes("fontPackCached("));
 assert.ok(!tabSource.includes(".then("));
 const renderSource=vm.runInNewContext("CustomThemeTab.prototype.render.toString()",ctx);
 assert.ok(renderSource.includes("this.lazy(fonts"));
 // Rendered callout links must follow the same selected color as source tokens.
 const calloutLinkRule=bundled.match(/\.callout \{[^{}]*--link-color: var\(--ct-bnw-point-link, var\(--text-muted\)\)/);
 assert.ok(calloutLinkRule);
 assert.match(bundled,/\.cm-underline\)\s*\{\s*color: var\(--ct-bnw-point-link\) !important;/);
 const embedded=plugin.customThemeStyle;
 plugin.onunload();
 assert.equal(embedded.parentNode,null);assert.equal(activeFonts.size,0);
 assert.equal(body.classList.contains("ctp-rosepine-light"),false);
 assert.equal(body.classList.contains("ctp-luminescence-light"),false);
 console.log("PASS: lightweight standalone runtime, 5 palettes, native settings manager, custom UI font, themed color, live variables, cleanup.");
})().catch(e=>{console.error(e);process.exitCode=1;});
