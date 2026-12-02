
const MODULE_ID = "harteschale-rollable";
const FLAG_KEY = "sheet";

const DEFAULTS = {
  attributes: { MU: 11, KL: 11, IN: 11, CH: 11, FF: 11, GE: 11, KO: 11, KK: 11 },
  stats: { LE: "", LEmax: "", AE: "", AEmax: "", INI: "", GS: "", MR: "", gMR: "", kMR: "", AT: "", PA: "", AW: "", FK: "", WS: "", RS: "", exhaustion: "" },
  ap: { total: "", remaining: "", bonus: "" },
  talents: [],
  weapons: [],
  ranged: [],
  spells: [],
  liturgies: [],
  gifts: [],
  notes: ""
};

Hooks.once("init", () => {
  const { api, sheets, apps } = foundry.applications;
  const { HandlebarsApplicationMixin } = api;
  const { ActorSheetV2 } = sheets;
  const { DocumentSheetConfig } = apps;

  class HarteschaleAddonSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
    static DEFAULT_OPTIONS = {
      classes: ["sheet", "actor", "harteschale-addon-sheet"],
      tag: "form",
      position: { width: 1400, height: 900 },
      window: { resizable: true },
      form: {
        submitOnChange: false,
        closeOnSubmit: false,
        submitOnClose: false,
        handler: async function() { await this._saveForm(); }
      },
      actions: {
        "save-sheet": this._onSaveAction,
        "add-row": this._onAddRowAction,
        "delete-row": this._onDeleteRowAction,
        "roll-attribute": this._onRollAttributeAction,
        "roll-talent": this._onRollTalentAction,
        "roll-spell": this._onRollSpellAction,
        "roll-liturgie": this._onRollLiturgieAction,
        "roll-weapon": this._onRollWeaponAction
      }
    };

    static PARTS = {
      form: {
        root: true,
        scrollable: [""],
        template: "modules/harteschale-rollable/templates/character-sheet.hbs"
      }
    };

    get title() {
      return `${this.actor.name} – Harteschale Zusatzbogen`;
    }

    async _prepareContext(options) {
      const context = await super._prepareContext(options);
      const stored = foundry.utils.deepClone(this.actor.getFlag(MODULE_ID, FLAG_KEY) ?? {});
      context.actor = this.actor;
      context.hs = foundry.utils.mergeObject(foundry.utils.deepClone(DEFAULTS), stored, {
        inplace: false,
        overwrite: true
      });
      return context;
    }

    _onRender(context, options) {
      super._onRender(context, options);
      const root = this.element;
      if (!root) return;
      root.querySelectorAll("input, textarea").forEach(el => {
        el.addEventListener("change", () => this._saveForm());
      });
    }

    async _saveForm() {
      const root = this.element;
      if (!root) return;

      const flag = foundry.utils.deepClone(this.actor.getFlag(MODULE_ID, FLAG_KEY) ?? {});
      flag.attributes ??= {};
      flag.stats ??= {};
      flag.ap ??= {};

      for (const type of ["talents", "weapons", "ranged", "spells", "liturgies", "gifts"]) {
        flag[type] = [...root.querySelectorAll(`.hs-row[data-type="${type}"]`)].map(row => {
          const obj = {};
          row.querySelectorAll("[data-field]").forEach(el => obj[el.dataset.field] = el.value);
          return obj;
        });
      }

      root.querySelectorAll("[data-hs-attr]").forEach(el => {
        flag.attributes[el.dataset.hsAttr] = el.value === "" ? "" : Number(el.value);
      });
      root.querySelectorAll("[data-hs-stat]").forEach(el => flag.stats[el.dataset.hsStat] = el.value);
      root.querySelectorAll("[data-hs-ap]").forEach(el => flag.ap[el.dataset.hsAp] = el.value);

      const notes = root.querySelector("[data-hs-notes]");
      if (notes) flag.notes = notes.value;

      await this.actor.setFlag(MODULE_ID, FLAG_KEY, flag);
    }

    static async _onSaveAction() {
      await this._saveForm();
      ui.notifications.info("Harteschale-Bogen gespeichert.");
    }

    static async _onAddRowAction(event, target) {
      await this._addRow(target.dataset.type);
    }

    static async _onDeleteRowAction(event, target) {
      await this._deleteRow(target.closest(".hs-row"));
    }

    static async _onRollAttributeAction(event, target) {
      await this._rollAttribute(target.dataset.attr);
    }

    static async _onRollTalentAction(event, target) {
      await this._rollProbe(target.closest(".hs-row"), "taw", "Talent", false);
    }

    static async _onRollSpellAction(event, target) {
      await this._rollProbe(target.closest(".hs-row"), "zfw", "Zauber", true);
    }

    static async _onRollLiturgieAction(event, target) {
      await this._rollProbe(target.closest(".hs-row"), "wert", "Liturgie", false);
    }

    static async _onRollWeaponAction(event, target) {
      await this._rollWeapon(target.closest(".hs-row"));
    }

    async _addRow(type) {
      await this._saveForm();
      const flag = foundry.utils.deepClone(this.actor.getFlag(MODULE_ID, FLAG_KEY) ?? {});
      flag[type] ??= [];

      const defaults = {
        talents: { name: "Neues Talent", probe: "KL|IN|CH", taw: "0", mod: "0" },
        weapons: { name: "Neue Waffe", at: "0", pa: "0", tp: "0", ini: "0", wm: "0", dk: "" },
        ranged: { name: "Neue Fernwaffe", fk: "0", lz: "0", tp: "0", range: "", count: "1" },
        spells: {
          name: "Neuer Zauber", stg: "", probe: "KL|IN|CH", zfw: "0", spez: "", zd: "",
          cost: "", range: "", duration: "", merkmale: "", lcd: ""
        },
        liturgies: { name: "Neue Liturgie", grad: "", probe: "MU|KL|IN", wert: "0", mod: "0", range: "", ld: "", duration: "", cost: "", effect: "", deity: "", source: "" },
        gifts: { name: "Neue Gabe / Bereich", wert: "0", probe: "", mod: "0", note: "" }
      };

      flag[type].push(foundry.utils.deepClone(defaults[type]));
      await this.actor.setFlag(MODULE_ID, FLAG_KEY, flag);
      await this.render({ force: true });
    }

    async _deleteRow(row) {
      if (!row) return;
      await this._saveForm();
      const type = row.dataset.type;
      const index = Number(row.dataset.index);
      const flag = foundry.utils.deepClone(this.actor.getFlag(MODULE_ID, FLAG_KEY) ?? {});
      if (!Array.isArray(flag[type])) return;
      flag[type].splice(index, 1);
      await this.actor.setFlag(MODULE_ID, FLAG_KEY, flag);
      await this.render({ force: true });
    }

    async _rollAttribute(attr) {
      await this._saveForm();
      const value = Number(this.actor.getFlag(MODULE_ID, `${FLAG_KEY}.attributes.${attr}`)) || 0;
      const roll = await new Roll("1d20").evaluate();
      const success = roll.total <= value;
      await roll.toMessage({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        flavor: `${attr}-Probe gegen ${value} — ${success ? "gelungen" : "misslungen"}`
      });
    }

    async _rollWeapon(row) {
      await this._saveForm();
      const name = row?.querySelector('[data-field="name"]')?.value || "Waffe";
      const at = Number(row?.querySelector('[data-field="at"]')?.value) || 0;
      const roll = await new Roll("1d20").evaluate();
      await roll.toMessage({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        flavor: `${name} – AT ${at} — ${roll.total <= at ? "getroffen" : "daneben"}`
      });
    }

    async _rollProbe(row, valueField, label, isSpell) {
      await this._saveForm();
      if (!row) return;

      const name = row.querySelector('[data-field="name"]')?.value || label;
      const probe = row.querySelector('[data-field="probe"]')?.value || "KL|IN|CH";
      const value = Number(row.querySelector(`[data-field="${valueField}"]`)?.value) || 0;
      const mod = Number(row.querySelector('[data-field="mod"]')?.value) || 0;

      const attrs = probe
        .split(/[|,;/]+/)
        .map(x => x.trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 3);

      while (attrs.length < 3) attrs.push("KL");

      const attrValues = attrs.map(a => Number(
        this.actor.getFlag(MODULE_ID, `${FLAG_KEY}.attributes.${a}`)
      ) || 0);

      const rolls = [];
      for (let i = 0; i < 3; i++) {
        const r = await new Roll("1d20").evaluate();
        rolls.push(r.total);
      }

      const penalties = rolls.map((r, i) => Math.max(0, (r + mod) - attrValues[i]));
      const spent = penalties.reduce((a, b) => a + b, 0);
      const remaining = value - spent;
      const success = remaining >= 0;

      const details = rolls.map((r, i) => {
        const effectiveRoll = r + mod;
        return `${attrs[i]} ${r}${mod ? ` (${effectiveRoll})` : ""} vs. ${attrValues[i]} → ${penalties[i] > 0 ? `-${penalties[i]}` : "✓"}`;
      }).join("<br>");

      const displayRemaining = remaining;

      const ones = rolls.filter(r => r === 1).length;
      const twenties = rolls.filter(r => r === 20).length;
      const quality = isSpell ? "ZfP*" : label === "Liturgie" ? "LkP*" : "TaP*";
      const special = twenties >= 2 ? "<br><strong>Doppel-20: automatischer Misserfolg</strong>" : ones >= 2 ? "<br><strong>Doppel-1: automatischer Erfolg</strong>" : "";
      const flavor = `${foundry.utils.escapeHTML(name)}<br>` +
        `Probe: ${foundry.utils.escapeHTML(attrs.join(" | "))}<br>` +
        details + `<br>` +
        `${isSpell ? "ZfW" : label === "Liturgie" ? "Wert" : "TaW"}: ${value}` +
        `${mod ? ` · Mod: ${mod > 0 ? "+" : ""}${mod}` : ""}<br>` +
        `<strong>${quality}: ${displayRemaining}</strong>` +
        (success ? "<br><strong>Probe gelungen</strong>" : "<br><strong>Probe misslungen</strong>") + special;

      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
        content: flavor
      });
    }
  }

  DocumentSheetConfig.registerSheet(foundry.documents.Actor, MODULE_ID, HarteschaleAddonSheet, {
    types: ["character"],
    makeDefault: false,
    canConfigure: true,
    label: "Harteschale Zusatzbogen"
  });
});
