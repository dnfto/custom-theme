/*
 * Custom Theme — standalone native Obsidian settings controller.
 * No YAML parser, color library, third-party settings framework, stylesheet
 * scanner, or runtime dependency on another community plugin.
 */
const { Plugin, PluginSettingTab, Setting, Notice, Modal, requestUrl, Platform } = require("obsidian");
const FIXED_CLASSES = ["ctp-rosepine-light", "ctp-frappe", "anp-theme-ext-light", "anp-theme-ext-dark", "css-settings-manager"];
const LEGACY_ID = "obsidian-style-settings";
const BUNDLED_SNIPPETS = ["code-block", "dataview", "fonts", "presentation", "table", "theme"];
const LIGHT_KEY = "anuppuccin-theme-settings-extended@@catppuccin-theme-extended";
const DARK_KEY = "anuppuccin-theme-settings-extended@@catppuccin-theme-dark-extended";
const SCHEMA_MAP = new Map(CT_SCHEMAS.flatMap(s => s.settings.filter(f => !["heading","info-text"].includes(f.type)).map(f => [s.id+"@@"+f.id,{section:s.id,field:f}])));
const PALETTES = {
  [LIGHT_KEY]: ["ctp-luminescence-light","ctp-notion-light","ctp-atom-light"],
  [DARK_KEY]: ["ctp-notion-dark","ctp-atom-dark"]
};
const MOBILE_KEYS = {
  [LIGHT_KEY]: "anuppuccin-theme-settings-extended@@ct-mobile-light-theme",
  [DARK_KEY]: "anuppuccin-theme-settings-extended@@ct-mobile-dark-theme"
};
function effectiveTheme(data,key,mobile=!!Platform?.isMobile){
  const override=data[MOBILE_KEYS[key]];
  return mobile&&PALETTES[key].includes(override)?override:data[key]||CT_INITIAL_SETTINGS[key];
}
// Existing named slots remain compatible internally. Free colors use semantic
// choice tokens, not names such as "flamingo" or "sapphire".
const COLOR_CHOICES = {
  "anuppuccin-light-theme-accents": "accent-light",
  "anuppuccin-theme-accents": "accent-dark",
  "anp-latex-inline-color": "math-inline",
  "anp-latex-block-color": "math-block",
  "anp-bold-custom": "bold",
  "anp-italic-custom": "italic",
  "anp-highlight-custom": "highlight",
  ...Object.fromEntries(Array.from({length:6},(_,i)=>["anp-h"+(i+1)+"-color-custom","h"+(i+1)]))
};
const PALETTE_SLOTS = ["rosewater","flamingo","pink","mauve","red","maroon","peach","yellow","green","teal","sky","sapphire","blue","lavender","text","subtext1","subtext0","overlay2","overlay1","overlay0","surface2","surface1","surface0","base","mantle","crust"];
const HISTORY_KEY = "__colorHistory";
const HISTORY_LIMIT = 48;
const STANDARD_COLORS = ["#000000","#FFFFFF","#808080","#C0C0C0","#FF0000","#FF8000","#FFFF00","#00A050","#00BCD4","#0047AB","#7F00FF","#E75480"];
const COLOR_SELECTION_PREFIX = "color:";
const FONT_IDS = new Set(["ct-auto-webfonts","vault-text-font","ct-interface-font","vault-heading-font","vault-code-font","anp-editor-font-source","anp-editor-font-lp","anp-editor-font-rv",...Array.from({length:6},(_,i)=>"ct-h"+(i+1)+"-font")]);
const FONT_PRESETS = [
  ["system-ui, sans-serif","System UI"], ['"D2Coding", monospace',"D2Coding"],
  ['"RIDIBatang-subset", serif',"RIDIBatang"], ['"Hiragino Sans", sans-serif',"Hiragino Sans"],
  ['"Noto Sans JP", sans-serif',"Noto Sans JP"], ['"Menlo", monospace',"Menlo"],
];
// Remote fonts are loaded by the plugin, not by CSS. Persistent downloads are optional.
const LATIN_RANGE = "U+0020-007E, U+2000-206F, U+2070-218F, U+2190-24FF, U+25A0-25FF, U+2700-27BF, U+2900-297F, U+2B00-2BFF";
const KOREAN_RANGE = "U+AC00-D7A3, U+1100-11FF, U+3130-318F, U+A960-A97F, U+D7B0-D7FF";
const JAPANESE_RANGE = "U+3000-303F, U+3040-309F, U+30A0-30FF, U+31F0-31FF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF";
const FONT_DOWNLOADS = [
  {name:"RIDIBatang (Korean)",files:[{file:"ridi.woff2",localNames:["RIDIBatang"],url:"https://cdn.jsdelivr.net/gh/TetraTheta/RIDIBatang-subset/dist/webfont/RIDIBatang-subset.woff2",faces:[["RIDIBatang-subset","400",KOREAN_RANGE],["H1-KO","800",KOREAN_RANGE]]}]},
  {name:"D2Coding (Latin)",files:[{file:"d2.woff2",localNames:["D2Coding ligature Regular","D2Coding","D2Coding Regular"],url:"https://cdn.jsdelivr.net/gh/wan2land/d2coding/fonts/d2coding-ligature-full.woff2",faces:[["D2Coding","400",LATIN_RANGE]]},{file:"d2-bold.woff2",localNames:["D2Coding ligature Bold","D2Coding Bold","D2Coding-Bold"],url:"https://cdn.jsdelivr.net/gh/wan2land/d2coding/fonts/d2coding-ligature-bold-full.woff2",faces:[["D2Coding","700",LATIN_RANGE]]}]},
  {name:"Bebas Neue (heading)",files:[{file:"bebas.woff2",localNames:["Bebas Neue","BebasNeue-Regular"],url:"https://cdn.jsdelivr.net/npm/@fontsource/bebas-neue@5.2.5/files/bebas-neue-latin-400-normal.woff2",faces:[["H1-EN","400 900","U+0020-007E"]]}]},
  {name:"Rampart One (heading)",files:[{file:"rampart.woff2",localNames:["Rampart One","RampartOne-Regular"],url:"https://cdn.jsdelivr.net/npm/@fontsource/rampart-one@5.2.5/files/rampart-one-japanese-400-normal.woff2",faces:[["H1-JA","400 900",JAPANESE_RANGE]]}]}
];
const safeClass = c => typeof c==="string" && /^[a-zA-Z0-9_-]+$/.test(c) && c!=="none";
const safeText = v => String(v??"").replace(/[;{}<>\r\n]/g,"").trim();
const keyFor = (section,id,mode) => section+"@@"+id+(mode?"@@"+mode:"");
function optionList(field) {
  return (field.options||[]).map(o=>typeof o==="string"?{value:o,label:o}:{value:String(o.value),label:String(o.label)});
}
function normalizeSettings(source) {
  const out = {};
  const data = source && typeof source==="object" && !Array.isArray(source) ? source : CT_INITIAL_SETTINGS;
  for(const [key,value] of Object.entries(data)) {
    const [section,id,mode]=key.split("@@");
    const item=SCHEMA_MAP.get(section+"@@"+id);
    if(!item || (mode && item.field.type!=="variable-themed-color")) continue;
    if(COLOR_CHOICES[id]&&typeof value==="string"&&value.startsWith(COLOR_SELECTION_PREFIX)){
      const c=canonicalColor(value.slice(COLOR_SELECTION_PREFIX.length));if(c)out[key]=COLOR_SELECTION_PREFIX+c;continue;
    }
    if(["string","number","boolean"].includes(typeof value)) out[key]=value;
  }
  if(Array.isArray(data[HISTORY_KEY]))out[HISTORY_KEY]=[...new Set(data[HISTORY_KEY].map(v=>canonicalColor(v)).filter(Boolean))].slice(0,HISTORY_LIMIT);
  for(const [key,choices] of Object.entries(PALETTES)) {
    if(!choices.includes(out[key])) out[key]=CT_INITIAL_SETTINGS[key];
  }
  return out;
}
function parseColor(value) {
  let s=String(value??"").trim().toLowerCase(), m;
  if(s==="transparent") return [0,0,0,0];
  if((m=s.match(/^#([0-9a-f]{3,8})$/))) {
    const h=m[1]; if(![3,4,6,8].includes(h.length)) return null;
    const full=h.length<=4?[...h].map(x=>x+x).join(""):h;
    return [parseInt(full.slice(0,2),16),parseInt(full.slice(2,4),16),parseInt(full.slice(4,6),16),full.length===8?parseInt(full.slice(6,8),16)/255:1];
  }
  if((m=s.match(/^rgba?\(\s*(.*?)\s*\)$/))) {
    const parts=m[1].replace(/\//g,",").split(/[\s,]+/).filter(Boolean);
    if(parts.length!==3 && parts.length!==4)return null;
    const rgb=parts.slice(0,3).map(x=>Math.round(Math.max(0,Math.min(255,parseFloat(x)*(x.endsWith("%")?2.55:1)))));
    const alpha=parts.length===4?Math.max(0,Math.min(1,parseFloat(parts[3])/(parts[3].endsWith("%")?100:1))):1;
    return [...rgb,alpha].every(Number.isFinite)?[...rgb,alpha]:null;
  }
  // CSS named and HSL colors are accepted using the browser's own color parser.
  if(typeof document!=="undefined" && globalThis.CSS?.supports?.("color",s)) {
    const ctx=document.createElement("canvas").getContext?.("2d");
    if(ctx){ctx.fillStyle="#000001";ctx.fillStyle=s;const canonical=ctx.fillStyle;if(canonical!==s)return parseColor(canonical);}
  }
  return null;
}
function hexColor(c,alpha=false) {
  const h=n=>Math.round(n).toString(16).padStart(2,"0");
  return "#"+c.slice(0,3).map(h).join("")+(alpha&&c[3]<1?h(c[3]*255):"");
}
function rgbaColor(c) {return c[3]===1?"rgb("+c.slice(0,3).join(",")+")":"rgba("+c.join(",")+")";}
function hslValues(c) {
  const [r,g,b]=c.slice(0,3).map(x=>x/255), max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
  let h=0,s=0;
  if(d){s=d/(1-Math.abs(2*l-1));h=max===r?((g-b)/d)%6:max===g?(b-r)/d+2:(r-g)/d+4;h=((h*60)+360)%360;}
  return [Number(h.toFixed(8)),Number((s*100).toFixed(8))+"%",Number((l*100).toFixed(8))+"%"].join(",");
}
function colorValue(c,format,opacity) {
  if(format==="rgb-values") return c.slice(0,3).join(",")+(opacity&&c[3]!==1?","+c[3]:"");
  if(format==="hsl-values") return hslValues(c)+(opacity&&c[3]!==1?","+c[3]:"");
  if(format==="hex") return hexColor(c,opacity);
  return rgbaColor(c);
}
function canonicalColor(value){
  const c=parseColor(value);return c?(c[3]===1?hexColor(c):rgbaColor([c[0],c[1],c[2],Number(c[3].toFixed(4))])):null;
}
function customColor(value){return typeof value==="string"&&value.startsWith(COLOR_SELECTION_PREFIX)?parseColor(value.slice(COLOR_SELECTION_PREFIX.length)):null;}
function defaultChoice(field){
  if(field.id==="anuppuccin-light-theme-accents")return "ctp-accent-light-rosewater";
  if(field.id==="anuppuccin-theme-accents")return "ctp-accent-rosewater";
  return field.default;
}
function colorContext(field,mode,data){
  const individual=field.id.match(/^ct-(luminescence-light|notion-light|notion-dark|atom-light|atom-dark)-/);
  if(individual)return individual[1];
  const preferred=mode||(field.id==="anuppuccin-light-theme-accents"?"light":field.id==="anuppuccin-theme-accents"?"dark":document.body.classList.contains("theme-dark")?"dark":"light");
  const key=preferred==="dark"?DARK_KEY:LIGHT_KEY;
  return String(effectiveTheme(data,key)).replace(/^ctp-/,"");
}
function paletteColor(data,slug,slot,fixed=false){
  const details="custom-theme-details@@ct-"+slug+"-"+slot;
  const global="anuppuccin-theme-settings@@ctp-custom-"+slot+"@@"+(slug.endsWith("-dark")?"dark":"light");
  const value=(fixed?undefined:data[global])||(fixed?undefined:data[details])||CT_INITIAL_SETTINGS[details];
  return canonicalColor(value)||"#808080";
}
function presetColor(data,slug,name){
  const key="custom-theme-details@@ct-"+slug+"-"+name;
  return canonicalColor(data[key]??CT_INITIAL_SETTINGS[key]);
}
function themeDefaultColor(field,slug,data,mode){
  const kind=COLOR_CHOICES[field.id];
  if(kind){
    if(kind.startsWith("accent-"))return presetColor(data,slug,"accent")||paletteColor(data,slug,"rosewater");
    if(/^h[1-6]$/.test(kind)){
      const n=Number(kind[1]);
      const explicit=presetColor(data,slug,kind);if(explicit)return explicit;
      const slot=slug.startsWith("notion")?["flamingo","sapphire","teal","yellow","green","maroon"][n-1]:n===2?"sapphire":"text";
      return paletteColor(data,slug,slot);
    }
    if(kind==="bold"||kind==="italic"||kind==="highlight"){
      const explicit=presetColor(data,slug,kind);if(explicit)return explicit;
      const c=parseColor(paletteColor(data,slug,kind==="italic"?"sapphire":"flamingo"));
      if(kind==="highlight")c[3]=0.2;
      return canonicalColor(rgbaColor(c));
    }
    return paletteColor(data,slug,"text");
  }
  const literal=canonicalColor(mode?field["default-"+mode]:field.default);
  if(literal)return literal;
  const slot=field.id.match(/^ctp-custom-(.+)$/)?.[1];if(slot)return presetColor(data,slug,slot)||paletteColor(data,slug,slot,true);
  if(field.id==="anp-code-bg-color")return paletteColor(data,slug,"crust",true);
  return paletteColor(data,slug,"text",true);
}
function classChoiceColor(field,slug,data,value){
  const c=customColor(value);if(c)return canonicalColor(rgbaColor(c));
  if(value==="none")return paletteColor(data,slug,"text");
  if(value===defaultChoice(field)||!value)return themeDefaultColor(field,slug,data);
  const slot=PALETTE_SLOTS.find(x=>String(value).endsWith("-"+x));
  if(!slot)return themeDefaultColor(field,slug,data);
  const rgb=parseColor(paletteColor(data,slug,slot));
  if(COLOR_CHOICES[field.id]==="highlight")rgb[3]=0.2;
  return canonicalColor(rgbaColor(rgb));
}
function fieldColor(field,slug,data,section,mode){
  const raw=data[keyFor(section,field.id,mode)];
  return COLOR_CHOICES[field.id]?classChoiceColor(field,slug,data,raw??field.default):canonicalColor(raw)||themeDefaultColor(field,slug,data,mode);
}
function desiredClasses(data) {
  const result=new Set(FIXED_CLASSES);
  for(const [key,{field}] of SCHEMA_MAP) {
    if(Object.values(MOBILE_KEYS).includes(key))continue;
    const value=PALETTES[key]?effectiveTheme(data,key):data[key]??field.default;
    if(field.type==="class-toggle" && value===true && safeClass(field.id)) result.add(field.id);
    if(COLOR_CHOICES[field.id]&&customColor(value))result.add("ct-color-custom-"+COLOR_CHOICES[field.id]);
    if(field.type==="class-select" && safeClass(value) && (value===field.default||optionList(field).some(o=>o.value===value))) result.add(value);
  }
  return result;
}
// Old settings keys still load without migration, but actual editable palette
// CSS properties use numbered, color-neutral identifiers.
function paletteVariableName(id){
  const global=id.match(/^ctp-custom-(.+)$/);
  const individual=id.match(/^(ct-(?:luminescence-light|notion-light|notion-dark|atom-light|atom-dark)-)(.+)$/);
  const slot=global?.[1]||individual?.[2];
  const index=PALETTE_SLOTS.slice(0,14).indexOf(slot);
  if(index<0)return id;
  return (global?"ct-global-":individual[1])+"slot-"+String(index+1).padStart(2,"0");
}
function variableStyles(data) {
  const groups={base:[],light:[],dark:[]};
  for(const [key,raw] of Object.entries(data)) {
    const [section,id,mode] = key.split("@@");
    const item=SCHEMA_MAP.get(section+"@@"+id);
    if(!item || !/^[\w-]+$/.test(id))continue;
    const f=item.field, group=mode==="light"||mode==="dark"?mode:"base", write=(name,value)=>groups[group].push("--"+name+":"+value+";");
    const choice=COLOR_CHOICES[id],choiceColor=choice&&customColor(raw);
    if(choiceColor){
      const prefix="ct-choice-"+choice;
      write(prefix,rgbaColor(choiceColor));write(prefix+"-rgb",choiceColor.slice(0,3).join(","));write(prefix+"-hsl",hslValues(choiceColor));
      continue;
    }
    if(["variable-number","variable-number-slider"].includes(f.type)) {
      const value=Number(raw); if(Number.isFinite(value)) write(id,String(value)+(f.format||""));
    }else if(["variable-text","variable-select"].includes(f.type)){
      const value=safeText(raw); if(value)write(id,f.quotes&&!FONT_IDS.has(id)?"'"+value+"'":value);
    }else if(["variable-color","variable-themed-color"].includes(f.type)){
      if(f.type==="variable-themed-color"&&!mode)continue;
      const c=parseColor(raw);if(!c)continue;
      write(paletteVariableName(id),colorValue(c,f.format,!!f.opacity));
      for(const v of f["alt-format"]||[])write(v.id,colorValue(c,v.format,!!f.opacity));
    }
  }
  return "body.css-settings-manager{"+groups.base.join("")+"}body.theme-light.css-settings-manager{"+groups.light.join("")+"}body.theme-dark.css-settings-manager{"+groups.dark.join("")+"}";
}

class ThemeSettingsManager {
  constructor(plugin,settings) {
    this.plugin=plugin;this.settings=normalizeSettings(settings);this.applied=new Set();
    this.styleTag=document.createElement("style");this.styleTag.id="css-settings-manager";document.head.appendChild(this.styleTag);
  }
  getSetting(section,id,mode){return this.settings[keyFor(section,id,mode)];}
  setSetting(section,id,value,mode) {
    const key=keyFor(section,id,mode);
    if(!SCHEMA_MAP.has(section+"@@"+id))return;
    this.settings[key]=value;this.settings=normalizeSettings(this.settings);this.apply();this.scheduleSave();if(FONT_IDS.has(id))this.plugin.scheduleAutomaticFonts();
  }
  rememberColor(value){
    const color=canonicalColor(value);if(!color)return;
    this.settings[HISTORY_KEY]=[color,...(this.settings[HISTORY_KEY]||[]).filter(v=>v!==color)].slice(0,HISTORY_LIMIT);this.scheduleSave();
  }
  colorHistory(){return [...(this.settings[HISTORY_KEY]||[])];}
  clearColorHistory(){this.settings[HISTORY_KEY]=[];this.scheduleSave();}
  clearSetting(section,id,mode) {
    delete this.settings[keyFor(section,id,mode)];this.settings=normalizeSettings(this.settings);this.apply();this.scheduleSave();if(FONT_IDS.has(id))this.plugin.scheduleAutomaticFonts();
  }
  apply() {
    const next=desiredClasses(this.settings);
    for(const c of this.applied)if(!next.has(c))document.body.classList.remove(c);
    for(const c of next)if(!this.applied.has(c))document.body.classList.add(c);
    const classesChanged=next.size!==this.applied.size||[...next].some(c=>!this.applied.has(c));
    this.applied=next;
    const css=variableStyles(this.settings);
    if(css!==this.styleTag.textContent||classesChanged){
      this.styleTag.textContent=css;
      clearTimeout(this.changeTimer);
      this.changeTimer=setTimeout(()=>{this.changeTimer=null;this.plugin.app.workspace.trigger("css-change",{source:"custom-theme"});},80);
    }
  }
  scheduleSave(){clearTimeout(this.saveTimer);this.saveTimer=setTimeout(()=>this.save().catch(e=>console.error("Custom Theme save",e)),200);}
  async save(){clearTimeout(this.saveTimer);this.saveTimer=null;await this.plugin.saveData(this.settings);}
  cleanup(){
    const pending=!!this.saveTimer;clearTimeout(this.saveTimer);clearTimeout(this.changeTimer);
    if(pending)this.plugin.saveData(this.settings).catch(e=>console.error("Custom Theme save",e));
    for(const c of this.applied)document.body.classList.remove(c);
    this.applied.clear();this.styleTag.remove();
  }
}

class CustomThemeTab extends PluginSettingTab {
  constructor(app,plugin){super(app,plugin);this.plugin=plugin;}
  display(){
    const el=this.containerEl;el.empty();el.addClass("ct-native-settings");
    new Setting(el).setName("Custom Theme").setHeading().setDesc("Five themes, with fonts and appearance controls built in.");
    this.results=el.createDiv("ct-settings-results");
    // Place search before the results without recreating it while typing.
    const search=el.createDiv("ct-settings-search");el.insertBefore(search,this.results);
    new Setting(search).setName("Find an option").addSearch(c=>c.setPlaceholder("Font, frame, highlight…").onChange(v=>this.render(v)));
    this.render("");
  }
  render(filter){
    const root=this.results;root.empty();this.filter=filter;this.colorRefreshers=[];const q=filter.trim().toLowerCase();
    if(q){
      for(const group of CT_SCHEMAS){
        const found=group.settings.filter(f=>!["heading","info-text"].includes(f.type)&&[f.title,f.description,f.id].join(" ").toLowerCase().includes(q));
        if(found.length){root.createEl("h3",{text:group.name});for(const f of found)this.renderField(root,group.id,f);}
      }return;
    }
    const themes=CT_SCHEMAS[0];root.createEl("h3",{text:"Themes"});
    for(const f of themes.settings)this.renderField(root,themes.id,f);
    const fonts=this.details(root,"Fonts","Current font stacks are the defaults. Set an individual font or a custom fallback list.");
    this.lazy(fonts,()=>this.renderFonts(fonts));
    for(const group of CT_SCHEMAS.slice(1)){
      const d=this.details(root,group.name.replace("Custom Theme - ",""),"");
      this.lazy(d,()=>this.renderTree(d,group));
    }
  }
  renderFonts(fonts){
    const downloads=this.details(fonts,"Optional font downloads","The plugin loads missing fonts from jsDelivr when selected. Download individual fonts to keep them offline; files remain on this device.");
    this.lazy(downloads,()=>this.renderFontDownloads(downloads));
    const fontList=[];
    for(const group of CT_SCHEMAS)for(const f of group.settings)if(FONT_IDS.has(f.id))fontList.push({section:group.id,field:f});
    const order=["ct-auto-webfonts","vault-text-font","ct-interface-font","vault-code-font","vault-heading-font","anp-editor-font-rv","anp-editor-font-lp","anp-editor-font-source",...Array.from({length:6},(_,i)=>"ct-h"+(i+1)+"-font")];
    fontList.sort((a,b)=>order.indexOf(a.field.id)-order.indexOf(b.field.id));
    for(const {section,field} of fontList)this.renderField(fonts,section,field);
  }
  renderFontDownloads(parent){
    // Obsidian 1.15's pop-out settings can hang when Setting.setDesc is
    // called from an asynchronous callback. Use already loaded cache state
    // for the initial rows. Explicit downloads report progress via notices.
    for(const pack of FONT_DOWNLOADS){
      const cached=pack.files.every(file=>this.plugin.cachedFontFiles?.has(file.file));
      const row=new Setting(parent).setName(pack.name).setDesc(cached?"Downloaded on this device":"Download for offline use");
      row.addButton(b=>b.setButtonText(cached?"Verify / download":"Download").onClick(async()=>{
        b.setDisabled(true);
        try{await this.plugin.downloadFontPack(pack);new Notice(pack.name+" ready for offline use.");}
        catch(e){new Notice("Font download failed: "+e.message);}
        finally{b.setDisabled(false);}
      }));
    }
  }
  details(parent,title,description){
    const d=parent.createEl("details",{cls:"ct-settings-group"});d.createEl("summary",{text:title});
    if(description)d.createEl("p",{text:description,cls:"setting-item-description"});
    return d;
  }
  lazy(details,render){
    let done=false;
    details.addEventListener("toggle",()=>{if(details.open&&!done){done=true;render();}});
  }
  renderTree(root,group){
    const stack=[{level:0,el:root}];
    // Create headings and lazy-render the controls belonging to each section.
    const tree={level:0,children:[]};const levels=[tree];
    for(const f of group.settings){
      if(FONT_IDS.has(f.id)||f.type==="info-text")continue;
      if(f.type==="heading"){
        const level=f.level||1;
        while(levels.length>1&&levels[levels.length-1].level>=level)levels.pop();
        const n={level,title:f.title,description:f.description,children:[]};
        levels[levels.length-1].children.push(n);levels.push(n);
      }else levels[levels.length-1].children.push({field:f});
    }
    const hasFields=node=>!!node.field||node.children.some(hasFields);
    const render=(el,node)=>{
      for(const child of node.children){
        if(child.field)this.renderField(el,group.id,child.field);
        else if(hasFields(child)){const d=this.details(el,child.title,child.description);this.lazy(d,()=>render(d,child));}
      }
    };
    render(root,tree);
  }
  renderField(parent,section,f){
    if(f.type==="heading"||f.type==="info-text")return;
    if(COLOR_CHOICES[f.id]){this.renderColor(parent,section,f);return;}
    if(f.type==="variable-themed-color"){
      this.renderColor(parent,section,f,"light");this.renderColor(parent,section,f,"dark");return;
    }
    if(f.type==="variable-color"){this.renderColor(parent,section,f);return;}
    const manager=this.plugin.settingsManager;
    const value=()=>manager.getSetting(section,f.id)??f.default??(f.type==="class-toggle"?false:"");
    const row=new Setting(parent).setName(f.title||f.id);
    if(f.description)row.setDesc(String(f.description));
    let component, refresh=()=>{};
    const update=v=>{manager.setSetting(section,f.id,v);if(f.id==="catppuccin-theme-extended"||f.id==="catppuccin-theme-dark-extended"||f.id==="ct-mobile-light-theme"||f.id==="ct-mobile-dark-theme")for(const refresh of this.colorRefreshers||[])refresh();};
    if(f.type==="class-toggle"){
      row.addToggle(c=>{component=c;c.setValue(!!value()).onChange(update);});refresh=()=>component.setValue(!!value());
    }else if(["class-select","variable-select"].includes(f.type)){
      row.addDropdown(c=>{component=c;const options=optionList(f);if(f.allowEmpty&&!options.some(o=>o.value==="none"))c.addOption("none","Default / none");
        if(f.default&&!options.some(o=>o.value===String(f.default))&&String(f.default)!=="none")c.addOption(String(f.default),"Default");
        for(const o of options)c.addOption(o.value,o.label);c.setValue(String(value())).onChange(update);});refresh=()=>component.setValue(String(value()));
    }else if(f.type==="variable-number-slider"){
      row.addSlider(c=>{component=c;c.setLimits(f.min??0,f.max??100,f.step??1).setValue(Number(value())).setDynamicTooltip().onChange(update);});refresh=()=>component.setValue(Number(value()));
    }else if(f.type==="variable-number"){
      row.addText(c=>{component=c;c.inputEl.type="number";c.inputEl.step="any";c.setValue(String(value())).onChange(v=>{if(v!==""&&Number.isFinite(Number(v)))update(Number(v));});});
      refresh=()=>component.setValue(String(value()));
    }else if(f.type==="variable-text"){
      row.addText(c=>{component=c;c.setValue(String(value())).setPlaceholder(String(f.default??"")).onChange(v=>{if(v.trim())update(v);else manager.clearSetting(section,f.id);});});
      if(FONT_IDS.has(f.id)){
        row.settingEl.addClass("ct-font-setting");
        row.addDropdown(c=>{c.addOption("","Font preset…").addOption("__default","Current default");for(const [v,label] of FONT_PRESETS)c.addOption(v,label);
          c.onChange(v=>{if(v==="__default"){manager.clearSetting(section,f.id);refresh();}else if(v){update(v);refresh();}c.setValue("");});});
      }
      refresh=()=>component.setValue(String(value()));
    }
    row.addExtraButton(c=>c.setIcon("reset").setTooltip("Restore default").onClick(()=>{manager.clearSetting(section,f.id);refresh();}));
  }
  renderColor(parent,section,f,mode){
    const manager=this.plugin.settingsManager;
    const title=(f.title||f.id)+(mode?" ("+mode+")":"");
    const row=new Setting(parent).setName(title);if(f.description)row.setDesc(String(f.description));
    let button;
    const refresh=()=>{
      const slug=colorContext(f,mode,manager.settings),color=fieldColor(f,slug,manager.settings,section,mode);
      if(button){
        button.setButtonText(color.toUpperCase());
        button.buttonEl.style.setProperty("--ct-swatch",color);
      }
    };
    row.addButton(c=>{button=c;c.buttonEl.addClass("ct-color-button");c.onClick(()=>new ThemeColorModal(this.app,manager,section,f,mode,()=>{for(const refresh of this.colorRefreshers||[])refresh();}).open());});
    this.colorRefreshers?.push(refresh);refresh();
    row.addExtraButton(c=>c.setIcon("reset").setTooltip("Restore theme default").onClick(()=>{
      if(COLOR_CHOICES[f.id])manager.setSetting(section,f.id,defaultChoice(f));
      else manager.clearSetting(section,f.id,mode);
      refresh();
    }));
  }
}

class ThemeColorModal extends Modal{
  constructor(app,manager,section,field,mode,onApplied){
    super(app);this.manager=manager;this.section=section;this.field=field;this.mode=mode;this.onApplied=onApplied;
    this.slug=colorContext(field,mode,manager.settings);
    this.isChoice=!!COLOR_CHOICES[field.id];
    this.allowAlpha=!!field.opacity||COLOR_CHOICES[field.id]==="highlight";
    const current=fieldColor(field,this.slug,manager.settings,section,mode);
    this.color=parseColor(current)||[128,128,128,1];this.selection={kind:"original"};
  }
  onOpen(){
    const el=this.contentEl;el.empty();this.modalEl.addClass("ct-color-modal");
    el.createEl("h2",{text:this.field.title+(this.mode?" ("+this.mode+")":"")});
    const preset=Object.entries(PALETTES).flatMap(([k])=>CT_SCHEMAS[0].settings.filter(f=>k.endsWith("@@"+f.id)).flatMap(optionList)).find(o=>o.value==="ctp-"+this.slug);
    el.createEl("p",{text:"Theme: "+(preset?.label||this.slug),cls:"setting-item-description"});
    const editor=el.createDiv("ct-color-editor");
    const preview=editor.createDiv("ct-color-preview");this.preview=preview;
    const input=editor.createEl("input",{type:"color",attr:{"aria-label":"Choose custom color"}});this.input=input;
    input.value=hexColor(this.color);
    input.addEventListener("input",()=>{const rgb=parseColor(input.value);if(rgb){rgb[3]=this.allowAlpha?this.color[3]:1;this.choose(rgb,{kind:"literal"});}});
    const text=editor.createEl("input",{type:"text",attr:{"aria-label":"Hex or RGB color",placeholder:"#RRGGBB"}});this.text=text;
    text.addEventListener("input",()=>{const c=parseColor(text.value);if(c){if(!this.allowAlpha)c[3]=1;this.choose(c,{kind:"literal"},true);}else{this.invalidText=true;this.status.textContent="Enter a valid HEX, RGB or RGBA color.";if(this.applyButton)this.applyButton.disabled=true;}});
    if(this.allowAlpha){
      const alpha=editor.createEl("input",{type:"range",attr:{min:"0",max:"100",step:"1","aria-label":"Opacity"}});this.alpha=alpha;
      this.alphaLabel=editor.createSpan({cls:"ct-opacity-label"});alpha.addEventListener("input",()=>{const c=[...this.color];c[3]=Number(alpha.value)/100;this.choose(c,{kind:"literal"});});
    }
    this.status=el.createDiv("ct-picker-status");
    this.sectionHeading(el,"Theme default","The preset default remains available permanently.");
    const defaults=el.createDiv("ct-swatch-grid ct-swatch-default");
    const def=themeDefaultColor(this.field,this.slug,this.manager.settings,this.mode);
    this.swatch(defaults,def,"Theme default",()=>this.choose(parseColor(def),{kind:"default"}),true);
    if(this.isChoice&&(this.field.allowEmpty||optionList(this.field).some(o=>o.value==="none"))){
      const none=defaults.createEl("button",{text:"None / inherit",cls:"ct-inherit-color"});
      none.addEventListener("click",()=>this.choose(parseColor(paletteColor(this.manager.settings,this.slug,"text")),{kind:"none"}));
    }
    this.sectionHeading(el,"Base colors","Fixed standard colors, shared by all themes.");
    const standard=el.createDiv("ct-swatch-grid ct-standard-colors");
    for(const rgb of STANDARD_COLORS)this.swatch(standard,rgb,rgb.toUpperCase(),()=>this.choose(parseColor(rgb),{kind:"literal"}),false);
    this.sectionHeading(el,"Theme palette","The existing color slots remain available in their fixed order.");
    const base=el.createDiv("ct-swatch-grid");
    if(this.isChoice){
      const choices=optionList(this.field).filter(o=>o.value!=="none"&&!o.value.endsWith("-theme-default"));
      for(const o of choices){
        const slot=PALETTE_SLOTS.find(x=>o.value.endsWith("-"+x));
        if(!slot)continue;
        const defaultSlot=o.value===defaultChoice(this.field);
        const rgb=defaultSlot?paletteColor(this.manager.settings,this.slug,slot):classChoiceColor(this.field,this.slug,this.manager.settings,o.value);
        this.swatch(base,rgb,rgb.toUpperCase(),()=>this.choose(parseColor(rgb),defaultSlot?{kind:"literal"}:{kind:"slot",value:o.value}),false);
      }
    }else{
      for(const slot of PALETTE_SLOTS){const rgb=paletteColor(this.manager.settings,this.slug,slot,true);this.swatch(base,rgb,rgb.toUpperCase(),()=>this.choose(parseColor(rgb),{kind:"literal"}),false);}
    }
    this.sectionHeading(el,"Recently used","Colors are saved after applying a selection.");
    const history=el.createDiv("ct-swatch-grid ct-color-history");this.history=history;
    this.renderHistory();
    const actions=el.createDiv("ct-color-actions");
    const cancel=actions.createEl("button",{text:"Cancel"});cancel.addEventListener("click",()=>this.close());
    const apply=actions.createEl("button",{text:"Apply color",cls:"mod-cta"});this.applyButton=apply;apply.addEventListener("click",()=>this.apply());
    this.update();
  }
  sectionHeading(parent,title,desc){parent.createEl("h4",{text:title});parent.createEl("p",{text:desc,cls:"setting-item-description"});}
  swatch(parent,color,label,callback,isDefault){
    const button=parent.createEl("button",{cls:"ct-color-swatch"+(isDefault?" ct-default-swatch":""),attr:{title:label,"aria-label":label}});
    button.style.setProperty("--ct-swatch",color);button.createSpan({cls:"ct-swatch-color"});
    if(isDefault)button.createSpan({text:"Default",cls:"ct-swatch-caption"});
    button.addEventListener("click",callback);return button;
  }
  renderHistory(){
    this.history.empty();const colors=this.manager.colorHistory();
    if(!colors.length){this.history.createSpan({text:"No saved colors yet.",cls:"setting-item-description"});return;}
    for(const color of colors)this.swatch(this.history,color,color.toUpperCase(),()=>this.choose(parseColor(color),{kind:"literal"}),false);
    const clear=this.history.createEl("button",{text:"Clear",cls:"ct-clear-history"});clear.addEventListener("click",()=>{this.manager.clearColorHistory();this.renderHistory();});
  }
  choose(color,selection,keepText=false){
    if(!color)return;this.invalidText=false;if(this.applyButton)this.applyButton.disabled=false;this.color=[...color];if(!this.allowAlpha)this.color[3]=1;this.selection=selection;this.update(keepText);
  }
  update(keepText=false){
    const color=rgbaColor(this.color);this.preview.style.backgroundColor=color;this.input.value=hexColor(this.color);
    if(!keepText)this.text.value=this.color[3]===1?hexColor(this.color):hexColor(this.color,true);
    if(this.alpha){this.alpha.value=String(Math.round(this.color[3]*100));this.alphaLabel.textContent=Math.round(this.color[3]*100)+"%";}
    this.status.textContent=(this.selection.kind==="default"?"Theme default":this.selection.kind==="slot"?"Base palette":this.selection.kind==="original"?"Current color":this.selection.kind==="none"?"None / inherit":"Custom color")+" · "+canonicalColor(color).toUpperCase();
  }
  apply(){
    if(this.invalidText)return;
    const color=canonicalColor(rgbaColor(this.color));
    if(this.selection.kind==="default"){
      if(this.isChoice)this.manager.setSetting(this.section,this.field.id,defaultChoice(this.field));
      else this.manager.clearSetting(this.section,this.field.id,this.mode);
    }else if(this.selection.kind==="none")this.manager.setSetting(this.section,this.field.id,"none");
    else if(this.selection.kind==="slot")this.manager.setSetting(this.section,this.field.id,this.selection.value);
    else if(this.selection.kind==="literal")this.manager.setSetting(this.section,this.field.id,this.isChoice?COLOR_SELECTION_PREFIX+color:color,this.mode);
    this.manager.rememberColor(color);this.onApplied();this.close();
  }
  onClose(){this.contentEl.empty();}

}

class CustomTheme extends Plugin {
  get fontDir(){return (this.manifest.dir||this.app.vault.configDir+"/plugins/"+this.manifest.id)+"/fonts";}
  async fontPackCached(pack){
    const adapter=this.app.vault?.adapter;
    return !!adapter && (await Promise.all(pack.files.map(f=>adapter.exists(this.fontDir+"/"+f.file)))).every(Boolean);
  }
  async registerFontFile(file,bytes){
    if(!this.fontActive||this.fontFiles.has(file.file))return;
    const faces=await Promise.all(file.faces.map(([family,weight,unicodeRange])=>new FontFace(family,bytes,{weight,unicodeRange,display:"swap"}).load()));
    if(!this.fontActive||this.fontFiles.has(file.file))return;
    this.fontFiles.set(file.file,faces);
    for(const face of faces)document.fonts.add(face);
  }
  validateFontBytes(bytes){
    if(!bytes||bytes.byteLength<4||bytes.byteLength>10000000||new DataView(bytes).getUint32(0)!==0x774f4632)throw Error("Invalid WOFF2 font data");
    return bytes;
  }
  async getFontBytes(file){
    if(this.fontBytes.has(file.file))return this.fontBytes.get(file.file);
    if(this.fontLoadTasks.has(file.file))return this.fontLoadTasks.get(file.file);
    const task=(async()=>{
      const adapter=this.app.vault.adapter,path=this.fontDir+"/"+file.file;
      if(await adapter.exists(path)){
        try{
          const bytes=this.validateFontBytes(await adapter.readBinary(path));
          if(this.fontActive){this.cachedFontFiles.add(file.file);this.fontBytes.set(file.file,bytes);}
          return bytes;
        }catch(e){console.warn("Custom Theme invalid font cache",file.file,e);}
      }
      if(!this.fontActive)throw Error("Custom Theme is disabled");
      const result=await requestUrl({url:file.url});
      if(result.status!==200)throw Error("Font request failed: "+result.status);
      const bytes=this.validateFontBytes(result.arrayBuffer);
      if(this.fontActive)this.fontBytes.set(file.file,bytes);
      return bytes;
    })();
    this.fontLoadTasks.set(file.file,task);
    try{return await task;}finally{this.fontLoadTasks.delete(file.file);}
  }
  async loadCachedFonts(){
    const adapter=this.app.vault?.adapter;
    if(!adapter||typeof FontFace==="undefined"||!document.fonts)return;
    for(const pack of FONT_DOWNLOADS)for(const file of pack.files){
      if(!this.fontActive)return;
      try{
        const path=this.fontDir+"/"+file.file;
        if(await adapter.exists(path)){
          const bytes=this.validateFontBytes(await adapter.readBinary(path));
          if(!this.fontActive)return;
          this.cachedFontFiles.add(file.file);this.fontBytes.set(file.file,bytes);
          await this.registerFontFile(file,bytes);
        }
      }catch(e){console.warn("Custom Theme font cache",file.file,e);}
    }
    if(this.fontActive&&this.fontFiles.size)this.app.workspace.trigger("css-change",{source:"custom-theme-fonts"});
  }
  async hasLocalFont(file){
    try{
      const [family,weight,unicodeRange]=file.faces[0];
      const local=file.localNames.map(name=>"local("+JSON.stringify(name)+")").join(",");
      await new FontFace(family,local,{weight,unicodeRange}).load();
      return true;
    }catch{return false;}
  }
  async loadAutomaticFonts(){
    if(!this.fontActive||!this.app.vault?.adapter||typeof FontFace==="undefined"||!document.fonts||this.settingsManager.getSetting("custom-theme-details","ct-auto-webfonts")===false)return;
    const stacks=[...SCHEMA_MAP.entries()].filter(([,item])=>FONT_IDS.has(item.field.id)).map(([key,item])=>String(this.settingsManager.settings[key]??item.field.default??"")).join(" ").toLowerCase();
    const files=FONT_DOWNLOADS.flatMap(pack=>pack.files).filter(file=>file.faces.some(([family])=>stacks.includes(family.toLowerCase())));
    await Promise.all(files.map(async file=>{
      if(this.fontFiles.has(file.file)||this.autoFontAttempts.has(file.file))return;
      this.autoFontAttempts.add(file.file);
      try{
        if(await this.hasLocalFont(file)||!this.fontActive)return;
        const bytes=await this.getFontBytes(file);
        await this.registerFontFile(file,bytes);
      }catch(e){console.warn("Custom Theme font unavailable; using fallback",file.file,e);}
    }));
    if(this.fontActive&&this.fontFiles.size)this.app.workspace.trigger("css-change",{source:"custom-theme-fonts"});
  }
  scheduleAutomaticFonts(){
    clearTimeout(this.fontTimer);
    this.fontTimer=setTimeout(()=>{this.fontTimer=null;void this.loadAutomaticFonts();},500);
  }
  async downloadFontPack(pack){
    const adapter=this.app.vault.adapter;
    if(!await adapter.exists(this.fontDir))await adapter.mkdir(this.fontDir);
    for(const file of pack.files){
      const bytes=await this.getFontBytes(file);
      await this.registerFontFile(file,bytes);
      if(!this.cachedFontFiles.has(file.file)){
        await adapter.writeBinary(this.fontDir+"/"+file.file,bytes);
        this.cachedFontFiles.add(file.file);
      }
    }
    this.app.workspace.trigger("css-change",{source:"custom-theme-fonts"});
  }
  async onload(){
    const css=this.app.customCss,plugins=this.app.plugins;
    this.settingsList=CT_SCHEMAS;this.errorList=[];this.fontActive=true;this.fontFiles=new Map();this.cachedFontFiles=new Set();this.fontBytes=new Map();this.fontLoadTasks=new Map();this.autoFontAttempts=new Set();
    try{
      // Never change another theme, snippet, or plugin's enabled state.
      // The user decides whether to use the Default appearance and turn off
      // overlapping styles; loading Custom Theme only installs its own CSS.
      if(css?.theme||plugins?.plugins?.[LEGACY_ID]||BUNDLED_SNIPPETS.some(name=>css?.enabledSnippets?.has(name))){
        new Notice("Custom Theme works best with the Default appearance and overlapping theme snippets disabled. Your settings were not changed.",8000);
      }
      const style=document.createElement("style");style.id="custom-theme-bundled-css";style.textContent=CT_BUNDLED_CSS;
      // Match the old CSS snippet cascade: theme typography follows the core styles.
      document.head.appendChild(style);
      this.customThemeStyle=style;
      this.settingsManager=new ThemeSettingsManager(this,await this.loadData());
      this.settingsManager.apply();
      void this.loadCachedFonts().then(()=>{if(this.fontActive)this.scheduleAutomaticFonts();});
      this.addSettingTab(new CustomThemeTab(this.app,this));
      this.addCommand({id:"open-settings",name:"Open Custom Theme settings",callback:()=>{this.app.setting.open();this.app.setting.openTabById(this.manifest.id);}});
      this.app.workspace.trigger("css-change",{source:"custom-theme"});
    }catch(error){
      this.settingsManager?.cleanup();this.customThemeStyle?.remove();
      new Notice("Custom Theme could not start.");throw error;
    }
  }
  onunload(){this.fontActive=false;clearTimeout(this.fontTimer);this.fontBytes?.clear();this.cachedFontFiles?.clear();for(const faces of this.fontFiles?.values()||[])for(const face of faces)document.fonts.delete(face);this.fontFiles?.clear();this.settingsManager?.cleanup();this.customThemeStyle?.remove();this.app.workspace.trigger("css-change",{source:"custom-theme"});}
}
module.exports=CustomTheme;
