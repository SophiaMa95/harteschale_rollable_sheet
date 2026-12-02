const MODULE_ID = "harteschale-rollable";
const FLAG_KEY = "sheet";
const ATTRIBUTES = ["MU","KL","IN","CH","FF","GE","KO","KK"];
const ATTR_NAMES = {MU:"Mut", KL:"Klugheit", IN:"Intuition", CH:"Charisma", FF:"Fingerfertigkeit", GE:"Gewandtheit", KO:"Konstitution", KK:"Körperkraft"};

const TALENT_SEEDS = [["Menschenkenntnis", "E", "KL|IN|IN", "Interaktionstalente"], ["Willenskraft", "E", "MU|MU|KL", "Interaktionstalente"], ["Argument./Überzeug.", "B", "KL|KL|IN", "Interaktionstalente"], ["Beleidigen/Provoz.", "B", "MU|IN|CH", "Interaktionstalente"], ["Charme", "C", "IN|CH|CH", "Interaktionstalente"], ["Drohen/Einschücht.", "C", "MU|IN|CH", "Interaktionstalente"], ["Lügen/Täuschen", "C", "KL|IN|CH", "Interaktionstalente"], ["Verhand./Verbünden", "C", "KL|IN|CH", "Interaktionstalente"], ["Logistik/Organisat.", "C", "KL|KL|IN", "Planungstalente"], ["Strategie", "C", "KL|KL|IN", "Planungstalente"], ["Taktik", "C", "KL|KL|IN", "Planungstalente"], ["Alchemie", "G", "KL|IN|FF", "Handwerkstalente"], ["Traditionelles Handw.", "C", "IN|FF|KO", "Handwerkstalente"], ["Kunst-/Feinhandw.", "B", "KL|FF|FF", "Handwerkstalente"], ["Jagen/Verfolgen", "E", "MU|IN|KO", "Wildnistalente"], ["Pflanzenkunde", "B", "KL|IN|KO", "Wildnistalente"], ["Tierkunde", "C", "KL|IN|KO", "Wildnistalente"], ["Orientierung", "C", "KL|IN|IN", "Wildnistalente"], ["Wildnisleben", "E", "IN|GE|KO", "Wildnistalente"], ["Allgemeinwissen", "C", "KL|KL|IN", "Wissenstalente"], ["Anführen", "C", "MU|IN|CH", "Wissenstalente"], ["Akadem. Wissen", "B", "KL|KL|IN", "Wissenstalente"], ["Heilkunst", "E", "IN|CH|FF", "Wissenstalente"], ["Götter/Kulte", "C", "KL|KL|IN", "Wissenstalente"], ["Magiekunde", "E", "KL|KL|IN", "Wissenstalente"], ["Seefahrt", "A", "FF|GE|KK", "Wissenstalente"], ["Kriegskunst", "C", "MU|KL|IN", "Individuelle Talente"], ["Handel", "A", "KL|KL|IN", "Individuelle Talente"], ["Fahrzeuge Lenken", "A", "IN|CH|FF", "Individuelle Talente"], ["Reiten", "C", "IN|GE|KK", "Individuelle Talente"], ["Darbietung/Künste", "B", "IN|CH|CH", "Individuelle Talente"], ["Sinnesschärfe", "G", "KL|IN|IN", "Individuelle Talente"], ["Athletik", "D", "GE|KO|KK", "Körpertalente"], ["Körperbeherrschung", "D", "IN|GE|KK", "Körpertalente"], ["Schleichen/Versteck.", "E", "IN|GE|GE", "Körpertalente"], ["Selbstbeherrschung", "E", "MU|KO|KK", "Körpertalente"], ["Etikette/Geh. Gesell.", "C", "KL|IN|CH", "Stadttalente"], ["Gassenw./Unterw.", "E", "KL|IN|CH", "Stadttalente"], ["Nachfor./Recherche", "E", "KL|IN|CH", "Stadttalente"], ["Stadtleben", "C", "KL|IN|CH", "Stadttalente"]];
const TALENT_CATS = {"Interaktionstalente": ["Menschenkenntnis", "Willenskraft", "Argument./Überzeug.", "Beleidigen/Provoz.", "Charme", "Drohen/Einschücht.", "Lügen/Täuschen", "Verhand./Verbünden"], "Planungstalente": ["Logistik/Organisat.", "Strategie", "Taktik"], "Handwerkstalente": ["Alchemie", "Traditionelles Handw.", "Kunst-/Feinhandw."], "Wildnistalente": ["Jagen/Verfolgen", "Pflanzenkunde", "Tierkunde", "Orientierung", "Wildnisleben"], "Wissenstalente": ["Allgemeinwissen", "Anführen", "Akadem. Wissen", "Heilkunst", "Götter/Kulte", "Magiekunde", "Seefahrt"], "Individuelle Talente": ["Kriegskunst", "Handel", "Fahrzeuge Lenken", "Reiten", "Darbietung/Künste", "Sinnesschärfe"], "Körpertalente": ["Athletik", "Körperbeherrschung", "Schleichen/Versteck.", "Selbstbeherrschung"], "Stadttalente": ["Etikette/Geh. Gesell.", "Gassenw./Unterw.", "Nachfor./Recherche", "Stadtleben"]};
const LITURGY_SEEDS = [["Eidsegen", "I*", "Berühr.", "1 SR", "LkP* Monate", "MU/WK um 6/10 erleichtert für Erfüllung"], ["Schutzsegen", "I*", "Berühr.", "2 Aktionen", "LkP* SR", "2 Schritt Radius Schutz vor niederen Wesen, SP für höhere"], ["Tranksegen", "I*", "Berühr.", "1 Stunde", "1 Tag", "IN +3, 1 ER; W6 (1) Proph. +5, (2) MU, (3) KO, (4) KK +3, (5) 1 ER, (6) TaW +5"], ["Tischgebet {Speisesegen}", "I*", "Berühr.", "6 Aktionen", "1 Tag", "Schlechte Eigenschaften -3, 1 EP für traviagefällige Arbeit"], ["Grabsegen", "I*", "Berühr.", "6 Aktionen", "LkP* SR", "MU +3, Willenskraft +5, 1 Entrückungspunkt"], ["Weisheitssegen", "I*", "Berühr.", "6 Aktionen", "LkP* SR", "KL +3, gMR +6, ein Reroll KL oder Talent auf KL"], ["Märtyrersegen", "I*", "selbst", "4 Aktionen", "LkP* SR", "keine Abzüge aus Wunden/ niedriger LE; SB +5, ein Zäh pro KR"], ["Kindersegen {Geburtssegen}", "I*", "Berühr.", "6 Aktionen", "LkP* SR", "CH +3, Charme +5; verdoppelt wenn für Kinder/Schutzlose einsetzen"], ["Glückssegen", "I*", "Berühr.", "6 Aktionen", "LkP* SR", "eine Wurfwiederholung für Talent, EW oder AW"], ["Heilungssegen", "I*", "Berühr.", "2 Aktionen", "augenblicklich", "heilt augenblicklich 6 + 2 je 5 LkP* LeP"], ["Feuersegen", "I*", "Berühr.", "6 Aktionen", "LkP* SR", "eine Waffe gilt als geweiht"], ["Harmoniesegen", "I*", "Berühr.", "6 Aktionen", "LkP* SR", "MU, KL, IN, CH -6 erleichtert; Schlechte Eigenschaften -6"]];
const PROF_SF = ["Menschenkenner", "Unbeirrbar", "Scharfsinn", "Bedacht", "Geistige Überlegenheit", "Gewitzt", "Situationsgespür", "Untrüglicher Instinkt", "Eindrucksvolle Persönlichkeit", "Sympathieträger", "Das gewisse Etwas", "Erleichterung defensiver MU-Proben", "Betörender Duft", "Provokant", "Charakterstark", "Wohlklang", "Rhetoriker", "Unbezwingbarer Wille", "Kulturkunde", "Geländekunde", "Wurf-Wdh.", "Gewitzt-Pkt."];
const COMBAT_SF = ["Beidhändiger Kampf", "Einhandkampf", "Initiative", "Abhärtung", "Schildkampf", "Zweihandkampf", "Ausweichen", "Rüstungsgewöhnung", "Parierwaffenkampf", "Meister des Reiterkampfes", "Wegducken", "Manöver"];
const RANGED_SF = ["Erhöhter Schaden", "Gezielter Schuss", "Schnellschuss", "Trickschütze", "Waffenmeister FK"];
const KARMA_SF = ["Stoßgebet", "Gemeinschaft der Gläubigen", "Göttlicher Wille", "Mystiker", "Götterdienstvorbereitung", "Reliquien"];

const DEFAULTS = {
  attributes: Object.fromEntries(ATTRIBUTES.map(k => [k, "11"])),
  stats: {LE:"", LEmax:"", LEregen:"", INI:"", GS:"", RS:"", MR:"", gMR:"", kMR:"", AT:"", PA:"", AW:"", FK:"", WS:"", uRS:"", exhaustion:"", Frei:"", Wunden:"", negW:""},
  ap: {total:"", remaining:"", bonus:""},
  languages: [], advantages: [], disadvantages: [], specialAbilities: [], combatTalents: [], combatSF: [], armor: [], weapons: [], rangedSF: [], ranged: [],
  magicValues: {LE:"", AE:"", aeMod:"0", merkmal:"", aufwertung:"", regeneration:"1W6 + 0", zukauf:"0", EP:"", spoMod:"0", zIni:"", LEW:"KL"},
  magicSF: [], spells: [], gifts: [], karmaValues: {LE:"", KE:"", entrueckung:"", regeneration:"", zukauf:"0", EP:"", deity:"", INI:""}, karmaSF: [], mirakel:"", liturgies: [],
  equipment: {money:"0",D:"0",S:"0",H:"0",K:"0",body:"",bags:""}, notes: {appearance:"",character:"",other:""}
};

function deepClone(o){return foundry.utils.deepClone(o);}
function n(v,d=0){const x=Number(String(v??"").replace(",","."));return Number.isFinite(x)?x:d;}
function probeParts(v){return String(v??"").split(/[|,;/]+/).map(x=>x.trim().toUpperCase()).filter(Boolean).slice(0,3);}
function esc(v){return foundry.utils.escapeHTML(String(v??""));}
function mergeSheetData(stored){
  const d=deepClone(DEFAULTS);
  if(stored&&typeof stored==="object"){
    for(const k of Object.keys(DEFAULTS)){
      if(Array.isArray(DEFAULTS[k])){ if(Array.isArray(stored[k])) d[k]=deepClone(stored[k]); }
      else if(DEFAULTS[k]&&typeof DEFAULTS[k]==="object"){ if(stored[k]&&typeof stored[k]==="object") Object.assign(d[k],deepClone(stored[k])); }
      else if(stored[k]!==undefined) d[k]=stored[k];
    }
  }
  if(!d.talents.length) d.talents=TALENT_SEEDS.map(([name,grade,probe,cat])=>({name,grade,probe,taw:"0",mod:"0",category:cat}));
  else d.talents=d.talents.map(x=>({...x,grade:x.grade??TALENT_META[x.name]?.grade??"",probe:x.probe??TALENT_META[x.name]?.probe??"",taw:x.taw??x.value??"0",mod:x.mod??"0",category:x.category??TALENT_META[x.name]?.category??"Individuelle Talente"}));
  if(!d.liturgies.length) d.liturgies=LITURGY_SEEDS.map(([name,grad,range,ld,duration,effect])=>({name,grad,probe:"",wert:"0",mod:"0",range,ld,duration,cost:"",effect,deity:"",source:""}));
  if(!d.combatSF.length) d.combatSF=COMBAT_SF.map(name=>({name,value:"–",note:""}));
  if(!d.rangedSF.length) d.rangedSF=RANGED_SF.map(name=>({name,value:"–",note:""}));
  if(!d.magicSF.length) d.magicSF=[];
  if(!d.karmaSF.length) d.karmaSF=KARMA_SF.map(name=>({name,value:"–",note:""}));
  return d;
}
function talentMap(){const m={};for(const [n,g,p,c] of TALENT_SEEDS)m[n]={name:n,grade:g,probe:p,category:c};return m;}
const TALENT_META=talentMap();

Hooks.once("init",()=>{
  const {api,sheets}=foundry.applications;
  const {HandlebarsApplicationMixin}=api;
  const {ActorSheetV2}=sheets;
  const {DocumentSheetConfig}=foundry.applications.apps;

  class HarteschaleAddonSheet extends HandlebarsApplicationMixin(ActorSheetV2){
    static DEFAULT_OPTIONS=foundry.utils.mergeObject(super.DEFAULT_OPTIONS,{
      id:"harteschale-addon-sheet",
      classes:["sheet","actor","harteschale-addon-sheet"],
      tag:"form",
      position:{width:1250,height:900},
      window:{resizable:true,contentClasses:["harteschale-window-content"]},
      form:{closeOnSubmit:false,handler:async function(event,form){event.preventDefault();await this._saveForm(form);}}
    });
    static PARTS={
      form:{template:"modules/harteschale-rollable/templates/character-sheet.hbs",scrollable:[".hs-scroll"]}
    };
    get actor(){return this.document;}
    async _prepareContext(options){const c=await super._prepareContext(options);c.actor=this.actor;c.hs=mergeSheetData(this.actor.getFlag(MODULE_ID,FLAG_KEY));c.attrNames=ATTR_NAMES;c.talentGroups=Object.entries(TALENT_CATS).map(([category,names])=>({category,rows:c.hs.talents.filter(t=>names.includes(t.name))}));return c;}
    async _onRender(context,options){
      await super._onRender(context,options);
      const root=this.element;
      const content=this.window?.content ?? root?.querySelector(".window-content");
      if(content){content.style.overflow="hidden";content.style.minHeight="0";content.style.height="100%";}
      const scroll=root?.querySelector(".hs-scroll");
      if(scroll){scroll.style.overflowY="auto";scroll.style.overflowX="hidden";scroll.style.minHeight="0";scroll.style.height="100%";scroll.tabIndex=0;}
      if(this._hsBound)return;
      this._hsBound=true;
      root.addEventListener("click",async e=>{
        const b=e.target.closest("button[data-action]");if(!b)return;e.preventDefault();
        try{
          switch(b.dataset.action){
            case "save-sheet": return this._saveForm(root.querySelector("form")||this.form);
            case "roll-attribute": return this._rollAttribute(b.dataset.attr);
            case "roll-talent": return this._rollRow(b,"talents","taw","TaP");
            case "roll-spell": return this._rollRow(b,"spells","zfw","ZfP");
            case "roll-liturgie": return this._rollRow(b,"liturgies","wert","LkP");
            case "roll-weapon": return this._rollWeapon(b);
            case "roll-ranged": return this._rollRanged(b);
            case "add-row": return this._addRow(b.dataset.type);
            case "delete-row": return this._deleteRow(b);
          }
        }catch(err){console.error(`${MODULE_ID} | Aktion fehlgeschlagen`,err);ui.notifications.error("Harteschale-Zusatzbogen: Aktion fehlgeschlagen. Siehe Konsole.");}
      });
    }
    async _saveForm(form){
      if(!form)return;
      const cur=mergeSheetData(this.actor.getFlag(MODULE_ID,FLAG_KEY));
      const fd=new FormData(form);
      for(const a of ATTRIBUTES)cur.attributes[a]=String(fd.get(`attributes.${a}`)??"");
      for(const k of Object.keys(cur.stats))cur.stats[k]=String(fd.get(`stats.${k}`)??"");
      for(const k of Object.keys(cur.ap))cur.ap[k]=String(fd.get(`ap.${k}`)??"");
      const objectKeys=["magicValues","karmaValues","equipment","notes"];
      for(const section of objectKeys)for(const k of Object.keys(cur[section]))cur[section][k]=String(fd.get(`${section}.${k}`)??"");
      for(const type of ["languages","advantages","disadvantages","specialAbilities","combatTalents","combatSF","armor","weapons","rangedSF","ranged","magicSF","spells","gifts","karmaSF","liturgies"]){
        const src=Array.isArray(cur[type])?cur[type]:[];
        cur[type]=src.map((row,i)=>{const out={...row};for(const f of Object.keys(row))out[f]=String(fd.get(`${type}.${i}.${f}`)??"");return out;});
      }
      cur.mirakel=String(fd.get("mirakel")??"");
      await this.actor.setFlag(MODULE_ID,FLAG_KEY,cur);
      ui.notifications.info("Harteschale-Zusatzbogen gespeichert.");
      await this.render({force:true});
    }
    async _addRow(type){
      const cur=mergeSheetData(this.actor.getFlag(MODULE_ID,FLAG_KEY));
      const defs={
        languages:{name:"Neue Sprache",value:"0",writing:"0"},advantages:{name:"Neuer Vorteil",value:"",note:""},disadvantages:{name:"Neuer Nachteil",value:"",note:""},specialAbilities:{name:"Neue Sonderfertigkeit",value:"–",note:""},combatTalents:{name:"Neues Kampftalent",value:"0",note:""},combatSF:{name:"Neue Kampf-SF",value:"–",note:""},armor:{rs:"0",urs:"0",exhaustion:"0",mod:"0",q:""},
        weapons:{name:"Neue Waffe",tpkk:"",tpge:"",ini:"0",wm:"",at:"0",pa:"0",weaponTp:"",totalTp:"",dk:"",q:"",special:""},rangedSF:{name:"Neue Fernkampf-SF",value:"–",note:""},ranged:{name:"Neue Fernkampfwaffe",tpkk:"",tpge:"",lz:"",fk:"0",tp:"",range:"",tprange:"",q:"",special:"",count:""},magicSF:{name:"Neue Magie-SF",value:"–",note:""},spells:{name:"Neuer Zauber",stg:"",probe:"",zfw:"0",spez:"",zd:"",cost:"",range:"",duration:"",merkmale:"",lcd:"",mod:"0"},gifts:{name:"Neue Gabe / LkW / RkW",wert:"0",probe:"",mod:"0",note:""},karmaSF:{name:"Neue karmale SF",value:"–",note:""},liturgies:{name:"Neue Liturgie",grad:"",probe:"",wert:"0",mod:"0",range:"",ld:"",duration:"",cost:"",effect:"",deity:"",source:""}
      };
      if(!defs[type])return;cur[type].push(deepClone(defs[type]));await this.actor.setFlag(MODULE_ID,FLAG_KEY,cur);await this.render({force:true});
    }
    async _deleteRow(button){const row=button.closest(".hs-row");if(!row)return;const type=row.dataset.type,index=Number(row.dataset.index),cur=mergeSheetData(this.actor.getFlag(MODULE_ID,FLAG_KEY));if(!cur[type]?.[index])return;cur[type].splice(index,1);await this.actor.setFlag(MODULE_ID,FLAG_KEY,cur);await this.render({force:true});}
    async _rollAttribute(attr){const sheet=mergeSheetData(this.actor.getFlag(MODULE_ID,FLAG_KEY)); const target=n(sheet.attributes[attr],0);const r=await new Roll("1d20").evaluate();await r.toMessage({speaker:ChatMessage.getSpeaker({actor:this.actor}),flavor:`${esc(ATTR_NAMES[attr])} (${attr}) – Ziel ${target}`});}
    async _rollRow(button,type,valueField,label){
      const row=button.closest(".hs-row");if(!row)return;
      const probe=row.querySelector('[data-field="probe"]')?.value??"";const attrs=probeParts(probe);while(attrs.length<3)attrs.push("");
      const base=n(row.querySelector(`[data-field="${valueField}"]`)?.value,0);const mod=n(row.querySelector('[data-field="mod"]')?.value,0);let remaining=base+mod;const parts=[];const rolls=[];
      for(const attr of attrs){const sheet=mergeSheetData(this.actor.getFlag(MODULE_ID,FLAG_KEY)); const av=n(sheet.attributes[attr],0);const r=await new Roll("1d20").evaluate();const die=n(r.total,0);const cost=Math.max(0,die-av);remaining-=cost;rolls.push(die);parts.push(`${esc(attr||"?")}: ${die}/${av} ${cost?`(-${cost})`:"✓"}`);}
      const name=row.querySelector('[data-field="name"]')?.value||label;const success=remaining>=0;
      const html=`<div class="hs-chat-roll"><h3>${esc(name)}</h3><div><b>Probe:</b> ${esc(attrs.join(" / "))}</div><div class="hs-chat-dice"><b>W20:</b> ${rolls.join(" · ")}</div><div>${parts.join(" · ")}</div><div><b>${esc(label)}:</b> ${base} · <b>Mod:</b> ${mod}</div><div class="hs-chat-result ${success?"success":"failure"}"><b>${success?"Probe gelungen":"Probe misslungen"}</b> · ${esc(label)}*: ${remaining}</div></div>`;
      await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this.actor}),content:html});
      ui.notifications[success?"info":"warn"](`${name}: ${success?"gelungen":"misslungen"} · ${label}* ${remaining}`);
    }
    async _rollWeapon(button){const row=button.closest(".hs-row");const at=n(row?.querySelector('[data-field="at"]')?.value,0);const name=row?.querySelector('[data-field="name"]')?.value||"Nahkampfangriff";const r=await new Roll("1d20").evaluate();const ok=r.total<=at;await r.toMessage({speaker:ChatMessage.getSpeaker({actor:this.actor}),flavor:`${esc(name)} – AT ${at} – ${ok?"gelungen":"misslungen"}`});}
    async _rollRanged(button){const row=button.closest(".hs-row");const fk=n(row?.querySelector('[data-field="fk"]')?.value,0);const name=row?.querySelector('[data-field="name"]')?.value||"Fernkampfangriff";const r=await new Roll("1d20").evaluate();const ok=r.total<=fk;await r.toMessage({speaker:ChatMessage.getSpeaker({actor:this.actor}),flavor:`${esc(name)} – FK ${fk} – ${ok?"gelungen":"misslungen"}`});}
  }
  DocumentSheetConfig.registerSheet(foundry.documents.Actor,MODULE_ID,HarteschaleAddonSheet,{types:["character"],makeDefault:false,label:"Harteschale Zusatzbogen"});
  console.log(`${MODULE_ID} | v1.0.0 geladen`);
});
