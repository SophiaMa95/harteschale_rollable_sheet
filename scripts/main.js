const MODULE_ID = "harteschale-rollable";
const FLAG_KEY = "sheet";

const ATTRIBUTES = ["MU", "KL", "IN", "CH", "FF", "GE", "KO", "KK"];

const DEFAULTS = {
  attributes: Object.fromEntries(ATTRIBUTES.map(k => [k, 11])),
  stats: {
    LE: "", LEmax: "", AE: "", AEmax: "", INI: "", GS: "", MR: "", gMR: "", kMR: "",
    AT: "", PA: "", AW: "", FK: "", WS: "", RS: "", uRS: "", exhaustion: "", Frei: "", Wunden: ""
  },
  ap: { total: "", remaining: "", bonus: "" },
  talents: [],
  weapons: [],
  ranged: [],
  spells: [],
  liturgies: [],
  gifts: [],
  notes: ""
};

function cloneDefaults() {
  return foundry.utils.deepClone(DEFAULTS);
}

function mergeSheetData(stored) {
  const data = foundry.utils.deepClone(DEFAULTS);
  if (!stored || typeof stored !== "object") return data;

  for (const key of ["attributes", "stats", "ap"]) {
    if (stored[key] && typeof stored[key] === "object") Object.assign(data[key], stored[key]);
  }
  for (const key of ["talents", "weapons", "ranged", "spells", "liturgies", "gifts"]) {
    if (Array.isArray(stored[key])) data[key] = foundry.utils.deepClone(stored[key]);
  }
  if (typeof stored.notes === "string") data.notes = stored.notes;
  return data;
}

function parseNumber(value, fallback = 0) {
  const n = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

function parseProbe(probe) {
  return String(probe ?? "")
    .split(/[|,;/]+/)
    .map(x => x.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 3);
}

Hooks.once("init", () => {
  const { api, sheets } = foundry.applications;
  const { HandlebarsApplicationMixin } = api;
  const { ActorSheetV2 } = sheets;
  const { DocumentSheetConfig } = foundry.applications.apps;

  class HarteschaleAddonSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
    static DEFAULT_OPTIONS = foundry.utils.mergeObject(super.DEFAULT_OPTIONS, {
      id: "harteschale-addon-sheet",
      classes: ["sheet", "actor", "harteschale-addon-sheet"],
      position: { width: 1180, height: 900 },
      window: { resizable: true },
      form: {
        closeOnSubmit: false,
        handler: async function(event, form) {
          await this._saveForm(form);
        }
      }
    });

    static PARTS = {
      form: {
        template: "modules/harteschale-rollable/templates/character-sheet.hbs",
        scrollable: [".hs-body"]
      }
    };

    get actor() {
      return this.document;
    }

    async _prepareContext(options) {
      const context = await super._prepareContext(options);
      context.actor = this.actor;
      context.hs = mergeSheetData(this.actor.getFlag(MODULE_ID, FLAG_KEY));
      return context;
    }

    async _onRender(context, options) {
      await super._onRender(context, options);
      if (this._hsListenersBound) return;
      this._hsListenersBound = true;

      this.element.addEventListener("click", async event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        event.preventDefault();

        const action = button.dataset.action;
        try {
          if (action === "save-sheet") return await this._saveForm(this.element.querySelector("form"));
          if (action === "roll-attribute") return await this._rollAttribute(button.dataset.attr);
          if (action === "roll-talent") return await this._rollRow(button, "talents", "TaW", "Talent");
          if (action === "roll-spell") return await this._rollRow(button, "spells", "ZfW", "Zauber");
          if (action === "roll-liturgie") return await this._rollRow(button, "liturgies", "Wert", "Liturgie");
          if (action === "roll-weapon") return await this._rollWeapon(button);
          if (action === "add-row") return await this._addRow(button.dataset.type);
          if (action === "delete-row") return await this._deleteRow(button);
        } catch (error) {
          console.error(`${MODULE_ID} | Aktion fehlgeschlagen`, error);
          ui.notifications.error("Harteschale-Zusatzbogen: Aktion fehlgeschlagen. Siehe Konsole.");
        }
      });
    }

    async _saveForm(form) {
      if (!form) return;
      const current = mergeSheetData(this.actor.getFlag(MODULE_ID, FLAG_KEY));
      const data = new FormData(form);

      for (const attr of ATTRIBUTES) current.attributes[attr] = parseNumber(data.get(`attributes.${attr}`), 0);
      for (const key of Object.keys(current.stats)) current.stats[key] = String(data.get(`stats.${key}`) ?? "");
      for (const key of Object.keys(current.ap)) current.ap[key] = String(data.get(`ap.${key}`) ?? "");
      current.notes = String(data.get("notes") ?? "");

      for (const type of ["talents", "weapons", "ranged", "spells", "liturgies", "gifts"]) {
        const rows = [];
        const source = Array.isArray(current[type]) ? current[type] : [];
        for (let i = 0; i < source.length; i++) {
          const row = { ...source[i] };
          for (const field of Object.keys(row)) {
            row[field] = String(data.get(`${type}.${i}.${field}`) ?? "");
          }
          rows.push(row);
        }
        current[type] = rows;
      }

      await this.actor.setFlag(MODULE_ID, FLAG_KEY, current);
      ui.notifications.info("Harteschale-Zusatzbogen gespeichert.");
      await this.render({ force: true });
    }

    async _addRow(type) {
      const current = mergeSheetData(this.actor.getFlag(MODULE_ID, FLAG_KEY));
      const defaults = {
        talents: { name: "Neues Talent", probe: "KL|IN|CH", taw: "0", mod: "0" },
        weapons: { name: "Neue Waffe", tpkk: "", tpge: "", ini: "0", wm: "", at: "0", pa: "0", weaponTp: "", totalTp: "", dk: "", q: "", special: "" },
        ranged: { name: "Neue Fernkampfwaffe", tpkk: "", tpge: "", lz: "", fk: "0", tp: "", range: "", tprange: "", q: "", special: "", count: "" },
        spells: { name: "Neuer Zauber", stg: "", probe: "KL|IN|CH", zfw: "0", spez: "", zd: "", cost: "", range: "", duration: "", merkmale: "", lcd: "" },
        liturgies: { name: "Neue Liturgie", grad: "", probe: "MU|IN|CH", wert: "0", mod: "0", range: "", ld: "", duration: "", cost: "", effect: "", deity: "", source: "" },
        gifts: { name: "Neuer Eintrag", wert: "0", probe: "", mod: "0", note: "" }
      };
      if (!defaults[type]) return;
      current[type].push(foundry.utils.deepClone(defaults[type]));
      await this.actor.setFlag(MODULE_ID, FLAG_KEY, current);
      await this.render({ force: true });
    }

    async _deleteRow(button) {
      const row = button.closest(".hs-row");
      if (!row) return;
      const type = row.dataset.type;
      const index = Number(row.dataset.index);
      const current = mergeSheetData(this.actor.getFlag(MODULE_ID, FLAG_KEY));
      if (!Array.isArray(current[type]) || !current[type][index]) return;
      current[type].splice(index, 1);
      await this.actor.setFlag(MODULE_ID, FLAG_KEY, current);
      await this.render({ force: true });
    }

    async _rollAttribute(attr) {
      const target = parseNumber(this.actor.getFlag(MODULE_ID, `${FLAG_KEY}.attributes.${attr}`), 0);
      const roll = await new Roll("1d20").evaluate();
      await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this.actor }), flavor: `${attr}-Probe` });
      ui.notifications[target > 0 && roll.total <= target ? "info" : "warn"](`${attr}: ${roll.total} ${roll.total <= target ? "≤" : ">"} ${target}`);
    }

    async _rollRow(button, type, valueField, label) {
      const row = button.closest(".hs-row");
      if (!row) return;
      const probe = row.querySelector('[data-field="probe"]')?.value ?? "";
      const target = parseNumber(row.querySelector(`[data-field="${valueField === "Wert" ? "wert" : valueField.toLowerCase()}"`)?.value, 0);
      const mod = parseNumber(row.querySelector('[data-field="mod"]')?.value, 0);
      const attrs = parseProbe(probe);
      while (attrs.length < 3) attrs.push("");

      const parts = [];
      let remainder = target + mod;
      for (const attr of attrs) {
        const attrValue = parseNumber(this.actor.getFlag(MODULE_ID, `${FLAG_KEY}.attributes.${attr}`), 0);
        const roll = await new Roll("1d20").evaluate();
        const delta = attrValue - roll.total;
        if (delta < 0) remainder += delta;
        parts.push({ attr, value: attrValue, roll: roll.total, delta });
      }

      const name = row.querySelector('[data-field="name"]')?.value || label;
      const result = Math.max(0, remainder);
      const success = remainder >= 0;
      const details = parts.map(p => `${p.attr || "?"} ${p.roll}/${p.value} (${p.delta >= 0 ? "+" : ""}${p.delta})`).join(" · ");
      const flavor = `${name}<br>Probe: ${attrs.join(" / ")}<br>${details}<br>Wert: ${target} · Mod: ${mod}<br><strong>${success ? "Probe gelungen" : "Probe misslungen"}</strong> · ${valueField}*: ${remainder}`;
      await new Roll("0").toMessage({ speaker: ChatMessage.getSpeaker({ actor: this.actor }), flavor });
      ui.notifications[success ? "info" : "warn"](`${name}: ${success ? "gelungen" : "misslungen"} · ${valueField}* ${remainder}`);
    }

    async _rollWeapon(button) {
      const row = button.closest(".hs-row");
      const at = parseNumber(row?.querySelector('[data-field="at"]')?.value, 0);
      const name = row?.querySelector('[data-field="name"]')?.value || "Nahkampfangriff";
      const roll = await new Roll("1d20").evaluate();
      const success = roll.total <= at;
      await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this.actor }), flavor: `${name} – AT ${at}` });
      ui.notifications[success ? "info" : "warn"](`${name}: ${success ? "AT gelungen" : "AT misslungen"}`);
    }
  }

  DocumentSheetConfig.registerSheet(foundry.documents.Actor, MODULE_ID, HarteschaleAddonSheet, {
    types: ["character"],
    makeDefault: false,
    label: "Harteschale Zusatzbogen"
  });

  console.log(`${MODULE_ID} | 0.8.0 geladen`);
});
