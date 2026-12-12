const MODULE_ID = "alternityd100-importer";
const IMPORT_SOURCE = "Alternity Importer";

const AVAILABILITY_MAP = {
  0: "any",
  1: "com",
  2: "con",
  3: "mil",
  4: "res"
};

const DAMAGE_TYPE_MAP = {
  1: "stu",
  2: "wou",
  3: "mor"
};

const WEAPON_DAMAGE_TYPE_MAP = {
  EN: "EN",
  HI: "HI",
  LI: "LI",
  PSI: "PSI"
};

const FIREPOWER_RATING_MAP = {
  O: 1,
  G: 2,
  A: 3
};

const ABILITY_BY_STAT_ID = {
  1: "str",
  2: "dex",
  3: "con",
  4: "int",
  5: "wil",
  6: "per"
};

const PUBLICATION_SOURCE_MAP = new Map([
  ["core", "core"],
  ["starships", "starships"],
  ["warships", "warships"],
  ["tangents", "tangents"],
  ["dataware", "dataware"],
  ["mindwalking", "mindwalking"],
  ["dragon 273", "dragon273"],
  ["dragon273", "dragon273"],
  ["externals", "externals"],
  ["gammaworld", "gammaworld"],
  ["sd aeg", "sdaeg"],
  ["star drive aeg", "sdaeg"],
  ["star drive arms and equipment guide", "sdaeg"],
  ["campaign", "campaign"],
  ["beyond science", "campaign"]
]);

const ITEM_FOLDER_LABELS = {
  achievement: "Achievements",
  augmentation: "Augmentations",
  clothing: "Clothing",
  communication: "Communication",
  equipment: "Equipment",
  goods: "Goods",
  medical: "Medical",
  miscellaneous: "Miscellaneous",
  professional: "Professional",
  psionic: "Psionics",
  race: "Race",
  sensor: "Sensor",
  shield: "Shields",
  survival: "Survival",
  weapon: "Weapons"
};

const SFRPG_STARSHIP_ITEM_TYPE_SET = new Set([
  "starshipAblativeArmor",
  "starshipFrame",
  "starshipArmor",
  "starshipShield",
  "starshipComputer",
  "starshipCrewQuarter",
  "starshipDefensiveCountermeasure",
  "starshipDriftEngine",
  "starshipExpansionBay",
  "starshipFortifiedHull",
  "starshipOtherSystem",
  "starshipPowerCore",
  "starshipReinforcedBulkhead",
  "starshipSecuritySystem",
  "starshipSensor",
  "starshipSpecialAbility",
  "starshipThruster",
  "starshipWeapon"
]);

const ALTERNITY_STARSHIP_ITEM_TYPE_ALIASES = new Map([
  ["starshipablative", "starshipAblativeArmor"],
  ["starshipablativearmor", "starshipAblativeArmor"],
  ["starshiparmor", "starshipArmor"],
  ["starshipcommunications", "starshipOtherSystem"],
  ["starshipcomputer", "starshipComputer"],
  ["starshipcrewquarter", "starshipCrewQuarter"],
  ["starshipdefence", "starshipDefensiveCountermeasure"],
  ["starshipdefense", "starshipDefensiveCountermeasure"],
  ["starshipdefensivecountermeasure", "starshipDefensiveCountermeasure"],
  ["starshipdrift", "starshipDriftEngine"],
  ["starshipdriftengine", "starshipDriftEngine"],
  ["starshipelectroniccountermeasure", "starshipDefensiveCountermeasure"],
  ["starshipengine", "starshipThruster"],
  ["starshipexpansionbay", "starshipExpansionBay"],
  ["starshipfortifiedhull", "starshipFortifiedHull"],
  ["starshipframe", "starshipFrame"],
  ["starshipothersystem", "starshipOtherSystem"],
  ["starshippower", "starshipPowerCore"],
  ["starshippowercore", "starshipPowerCore"],
  ["starshipreactor", "starshipPowerCore"],
  ["starshipreinforcedbulkhead", "starshipReinforcedBulkhead"],
  ["starshipsecuritysystem", "starshipSecuritySystem"],
  ["starshipsensor", "starshipSensor"],
  ["starshipshield", "starshipShield"],
  ["starshipspecialability", "starshipSpecialAbility"],
  ["starshipthruster", "starshipThruster"],
  ["starshipweapon", "starshipWeapon"]
]);

const STARSHIP_RANGE_CHOICES = new Set(["none", "short", "medium", "long"]);
const STARSHIP_WEAPON_CLASS_CHOICES = new Set(["light", "heavy", "capital", "spinal"]);
const STARSHIP_WEAPON_TYPE_CHOICES = new Set(["direct", "ecm", "melee", "tracking"]);
const STARSHIP_ARC_CHOICES = new Set(["", "forward", "starboard", "aft", "port", "turret"]);

let systemSkillLookupPromise = null;
let skillIdMapPromise = null;

function normalizeName(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function asNumber(value, fallback = null) {
  if (value === null || value === undefined || value === "" || value === "-") {
    return fallback;
  }

  const parsed = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : fallback;
}

function getText(node, selector = null) {
  const target = selector ? node?.querySelector?.(selector) : node;
  return target?.textContent?.trim?.() ?? "";
}

function titleCase(value) {
  return String(value ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function normalizePublicationSource(...values) {
  for (const value of values) {
    const normalized = normalizeName(value);
    if (!normalized) {
      continue;
    }

    if (PUBLICATION_SOURCE_MAP.has(normalized)) {
      return PUBLICATION_SOURCE_MAP.get(normalized);
    }

    if (normalized.includes("mindwalking")) return "mindwalking";
    if (normalized.includes("dragon") && normalized.includes("273")) return "dragon273";
    if (normalized.includes("external")) return "externals";
    if (normalized.includes("star drive") || normalized.includes("sd aeg") || normalized.includes("sdaeg")) return "sdaeg";
    if (normalized.includes("core")) return "core";
  }

  return "campaign";
}

function makeDescription({ summary = "", details = [], notes = [] }) {
  const lines = [];

  if (summary) {
    lines.push(`<p>${escapeHtml(summary)}</p>`);
  }

  if (details.length) {
    lines.push("<ul>");
    for (const detail of details.filter(Boolean)) {
      lines.push(`<li>${escapeHtml(detail)}</li>`);
    }
    lines.push("</ul>");
  }

  if (notes.length) {
    lines.push("<h3>Imported Notes</h3>");
    lines.push("<ul>");
    for (const note of notes.filter(Boolean)) {
      lines.push(`<li>${escapeHtml(note)}</li>`);
    }
    lines.push("</ul>");
  }

  return lines.join("\n");
}

function getSpecialNotes(node) {
  return Array.from(node?.querySelectorAll?.("SpecialItems > SpecialItem > Note") ?? [])
    .map((noteNode) => getText(noteNode))
    .filter(Boolean);
}

function parseWalterDamageNode(attackDamageNode) {
  if (!attackDamageNode) {
    return {
      ord: { dice: "0", type: "stu" },
      goo: { dice: "0", type: "stu" },
      ama: { dice: "0", type: "stu" }
    };
  }

  const result = {
    ord: { dice: "0", type: "stu" },
    goo: { dice: "0", type: "stu" },
    ama: { dice: "0", type: "stu" }
  };

  for (const [tagName, key] of [["AttackDieO", "ord"], ["AttackDieG", "goo"], ["AttackDieA", "ama"]]) {
    const dieNode = attackDamageNode.querySelector(tagName);
    if (!dieNode) {
      continue;
    }

    const number = asNumber(dieNode.getAttribute("Number"), 0);
    const die = asNumber(dieNode.getAttribute("Die"), 0);
    const baseAdd = asNumber(dieNode.getAttribute("BaseAdd"), 0);
    const damageType = DAMAGE_TYPE_MAP[asNumber(dieNode.getAttribute("Type"), 1)] ?? "stu";

    let diceText = "";
    if (number > 0 && die > 0) {
      diceText = `${number}d${die}`;
    }
    if (baseAdd > 0) {
      diceText = diceText ? `${diceText}+${baseAdd}` : String(baseAdd);
    } else if (baseAdd < 0) {
      diceText = diceText ? `${diceText}${baseAdd}` : String(baseAdd);
    }

    result[key] = {
      dice: diceText || "0",
      type: damageType
    };
  }

  return result;
}

function mapEquipmentType(className) {
  const normalized = normalizeName(className);
  if (normalized === "clothing") return "clothing";
  if (normalized === "communications" || normalized === "communication") return "communication";
  if (normalized === "medical gear" || normalized === "medical") return "medical";
  if (normalized === "miscellaneous gear" || normalized === "miscellaneous") return "miscellaneous";
  if (normalized === "professional equipment" || normalized === "professional") return "professional";
  if (normalized === "sensors" || normalized === "sensor") return "sensor";
  if (normalized === "survival gear" || normalized === "survival") return "survival";
  return "goods";
}

function mapShieldOrEquipmentType(name) {
  return normalizeName(name).includes("shield") ? "shield" : "equipment";
}

function normalizeRangePart(value) {
  const text = String(value ?? "").trim();
  return text || "0";
}

function parseWeaponDamageType(value) {
  const [rawDamageType = "LI", rawFirepower = "O"] = String(value ?? "LI/O")
    .split("/")
    .map((part) => String(part ?? "").trim().toUpperCase());

  const damageType = WEAPON_DAMAGE_TYPE_MAP[rawDamageType] ?? "LI";
  const firepower = FIREPOWER_RATING_MAP[rawFirepower] ? rawFirepower : "O";

  return {
    damageType,
    firepower,
    firepowerN: FIREPOWER_RATING_MAP[firepower]
  };
}

function buildBaseItemData({
  name,
  type,
  sourceKey,
  sourceLabel,
  description,
  system = {},
  flags = {}
}) {
  return {
    name,
    type,
    system: {
      description: {
        value: description || ""
      },
      attributes: {
        source: sourceLabel || "",
        pubnsource: sourceKey || "campaign"
      },
      ...system
    },
    flags: {
      [MODULE_ID]: {
        importedAt: new Date().toISOString(),
        importKind: "item-xml",
        sourceLabel: sourceLabel || "",
        ...flags
      }
    }
  };
}

function buildModifier({
  name,
  modifier,
  effectType,
  valueAffected = "",
  notes = ""
}) {
  return {
    _id: foundry.utils.randomID(),
    name,
    modifier,
    type: "untyped",
    modifierType: "constant",
    effectType,
    valueAffected,
    enabled: true,
    source: IMPORT_SOURCE,
    notes,
    subtab: "permanent",
    condition: "",
    max: Number.isFinite(Number(modifier)) ? Number(modifier) : 0
  };
}

function parseSkillCatalogDocument(document) {
  return Array.from(document.querySelectorAll("Skills > Skill")).map((node) => ({
    id: asNumber(node.getAttribute("ID"), null),
    broadId: asNumber(node.getAttribute("BroadID"), null),
    name: node.getAttribute("Name") || "",
    source: node.getAttribute("Source") || document.documentElement?.getAttribute?.("Name") || "",
    psiType: asNumber(document.documentElement?.getAttribute?.("PsiType"), 0)
  }));
}

function buildSystemSkillLookup(skills) {
  const byWalterId = new Map();
  const byName = new Map();

  for (const [skillKey, skillData] of Object.entries(skills ?? {})) {
    const skillId = asNumber(skillData?.id, null);
    if (skillId !== null) {
      byWalterId.set(skillId, skillKey);
    }

    const label = skillData?.label || skillData?.name || skillKey;
    byName.set(normalizeName(label), skillKey);
  }

  return { byWalterId, byName };
}

async function loadSystemSkillLookup() {
  if (!systemSkillLookupPromise) {
    systemSkillLookupPromise = (async () => {
      const actorSkills = game.model?.Actor?.character?.skills
        ?? game.system?.model?.Actor?.character?.skills
        ?? game.actors?.find((actor) => actor.type === "character" && actor.system?.skills)?.system?.skills
        ?? null;

      if (actorSkills) {
        return buildSystemSkillLookup(actorSkills);
      }

      const response = await fetch("systems/Alternityd100/template.json");
      if (!response.ok) {
        throw new Error("Unable to load Alternityd100 system skill definitions.");
      }

      const template = await response.json();
      return buildSystemSkillLookup(template?.Actor?.templates?.common?.skills ?? {});
    })();
  }

  return systemSkillLookupPromise;
}

async function loadSkillIdMap() {
  if (!skillIdMapPromise) {
    skillIdMapPromise = (async () => {
      const response = await fetch(`modules/${MODULE_ID}/scripts/skill-id-map.json`);
      if (!response.ok) {
        throw new Error("Unable to load the Alternity importer skill-id map.");
      }

      return response.json();
    })();
  }

  return skillIdMapPromise;
}

function buildSkillReferenceLookup(skillIdMap = {}, entries = []) {
  const byWalterId = new Map();

  for (const [id, entry] of Object.entries(skillIdMap ?? {})) {
    const numericId = asNumber(id, null);
    if (numericId === null) {
      continue;
    }

    byWalterId.set(numericId, {
      id: numericId,
      ...entry
    });
  }

  for (const entry of entries ?? []) {
    if (Number.isFinite(entry?.id)) {
      byWalterId.set(entry.id, entry);
    }
  }

  return { byWalterId };
}

function resolveSystemSkillKey(skillId, systemLookup, referenceLookup) {
  if (!Number.isFinite(skillId) || skillId < 0) {
    return "";
  }

  const directMatch = systemLookup.byWalterId.get(skillId);
  if (directMatch) {
    return directMatch;
  }

  const reference = referenceLookup.byWalterId.get(skillId);
  if (!reference) {
    return "";
  }

  const byName = systemLookup.byName.get(normalizeName(reference.name));
  if (byName) {
    return byName;
  }

  if (Number.isFinite(reference.broadId) && systemLookup.byWalterId.has(reference.broadId)) {
    return systemLookup.byWalterId.get(reference.broadId);
  }

  return "";
}

async function applySkillRequirements(items, warnings, additionalSkillReferences = []) {
  const systemLookup = await loadSystemSkillLookup();
  const skillIdMap = await loadSkillIdMap();
  const referenceLookup = buildSkillReferenceLookup(skillIdMap, additionalSkillReferences);

  for (const item of items) {
    const skillId = asNumber(item.flags?.[MODULE_ID]?.sourceId, null);
    if (skillId === null || skillId < 0) {
      continue;
    }

    const resolvedSkill = resolveSystemSkillKey(skillId, systemLookup, referenceLookup);
    if (resolvedSkill) {
      item.system.skill = resolvedSkill;
      continue;
    }

    warnings.push(`Could not resolve skill ID ${skillId} for imported item ${item.name}.`);
  }
}

async function applySpeciesFreeSkillMappings(items, warnings, additionalSkillReferences = []) {
  const skillIdMap = await loadSkillIdMap();
  const referenceLookup = buildSkillReferenceLookup(skillIdMap, additionalSkillReferences);

  for (const item of items) {
    if (item.type !== "race") {
      continue;
    }

    const freeSkillIds = Array.isArray(item.flags?.[MODULE_ID]?.freeSkillIds)
      ? item.flags[MODULE_ID].freeSkillIds
      : [];
    const broadSkills = {};
    const bonusPsionicBaseSkills = [];

    for (const freeSkillId of freeSkillIds) {
      if (!Number.isFinite(freeSkillId)) {
        continue;
      }

      const reference = referenceLookup.byWalterId.get(freeSkillId);
      if (!reference) {
        warnings.push(`Could not resolve free skill ID ${freeSkillId} for imported species ${item.name}.`);
        continue;
      }

      if ((reference.psiType ?? 0) > 0) {
        bonusPsionicBaseSkills.push(reference.name);
        continue;
      }

      const broadSkillKey = reference?.broadSkillKey || "";
      if (!broadSkillKey) {
        warnings.push(`Could not resolve free skill ID ${freeSkillId} for imported species ${item.name}.`);
        continue;
      }

      broadSkills[broadSkillKey] = true;
    }

    item.system.broadSkills = broadSkills;

    if (bonusPsionicBaseSkills.length) {
      const uniqueNames = [...new Set(bonusPsionicBaseSkills)];
      const psionicSummary = `<p><strong>Bonus Psionic Base Skills:</strong> ${escapeHtml(uniqueNames.join(", "))}</p>`;
      const existingDescription = item.system?.description?.value || "";
      item.system.description.value = existingDescription
        ? `${existingDescription}\n${psionicSummary}`
        : psionicSummary;
    }
  }
}

function parseWeaponItems(document, sourceName) {
  return Array.from(document.querySelectorAll("AttackForms > AttackForm")).map((node) => {
    const name = node.getAttribute("Name") || getText(node, "Name") || "Imported Weapon";
    const attackType = asNumber(node.getAttribute("Type"), 1);
    const modeText = String(node.getAttribute("Mode") ?? "");
    const rangeParts = String(node.getAttribute("Range") ?? "").split("/").map((part) => part.trim());
    const sourceKey = normalizePublicationSource(node.getAttribute("Source"), sourceName);
    const specialNotes = getSpecialNotes(node);
    const damage = parseWalterDamageNode(node.querySelector("AttackDamage"));
    const weaponDamage = parseWeaponDamageType(node.getAttribute("DamageType"));

    return buildBaseItemData({
      name,
      type: "weapon",
      sourceKey,
      sourceLabel: node.getAttribute("Source") || sourceName,
      description: makeDescription({
        summary: `${name} imported from ${node.getAttribute("Source") || sourceName}.`,
        details: [
          `Skill ID: ${node.getAttribute("SkillID") || ""}`,
          `Damage: ${getText(node, "Damage") || ""}`,
          `Range: ${node.getAttribute("Range") || ""}`,
          `Mode: ${modeText || "-"}`
        ],
        notes: specialNotes
      }),
      system: {
        quantity: 1,
        bulk: asNumber(node.getAttribute("Mass"), 0),
        price: asNumber(node.getAttribute("Cost"), 0),
        Cost: String(node.getAttribute("Cost") ?? "0"),
        equipped: false,
        progressLevel: String(asNumber(node.getAttribute("PL"), 0)),
        availability: AVAILABILITY_MAP[asNumber(node.getAttribute("Availability"), 1)] ?? "com",
        actions: String(node.getAttribute("Actions") ?? "3"),
        clipSize: String(node.getAttribute("ClipSize") ?? "0"),
        clipCost: String(node.getAttribute("ClipCost") ?? "0"),
        hide: String(node.getAttribute("Hide") ?? "0"),
        mass: String(node.getAttribute("Mass") ?? "0"),
        accur: String(node.getAttribute("Accuracy") ?? "0"),
        skill: "",
        weaponType: attackType === 0 ? "meleeW" : attackType === 2 ? "heavyW" : normalizeName(name).includes("grenade") ? "explos" : "rangedW",
        mode: {
          fire: modeText.includes("F"),
          burst: modeText.includes("B"),
          auto: modeText.includes("A")
        },
        range: {
          short: normalizeRangePart(rangeParts[0]),
          medium: normalizeRangePart(rangeParts[1] ?? rangeParts[0]),
          long: normalizeRangePart(rangeParts[2] ?? rangeParts[1] ?? rangeParts[0])
        },
        capacity: {
          value: 0,
          max: asNumber(node.getAttribute("ClipSize"), 0)
        },
        firepower: weaponDamage.firepower,
        firepowerN: weaponDamage.firepowerN,
        damage: {
          type: weaponDamage.damageType,
          ord: damage.ord,
          goo: damage.goo,
          ama: damage.ama
        }
      },
      flags: {
        sourceId: node.getAttribute("SkillID") || "",
        importType: "weapon"
      }
    });
  });
}

function parseArmorItems(document, sourceName) {
  return Array.from(document.querySelectorAll("ArmorList > ArmorItem")).map((node) => {
    const name = node.getAttribute("Name") || "Imported Armor";
    const type = mapShieldOrEquipmentType(name);
    const sourceKey = normalizePublicationSource(node.getAttribute("Source"), sourceName);
    const specialNotes = getSpecialNotes(node);
    const actionPenalty = asNumber(node.getAttribute("AP"), 0);
    const modifiers = actionPenalty
      ? [buildModifier({
          name: "Imported Armor Action Penalty",
          modifier: Math.abs(actionPenalty),
          effectType: "initiative",
          valueAffected: "steps",
          notes: "Imported from XML AP field."
        })]
      : [];

    return buildBaseItemData({
      name,
      type,
      sourceKey,
      sourceLabel: node.getAttribute("Source") || sourceName,
      description: makeDescription({
        summary: `${name} imported from ${node.getAttribute("Source") || sourceName}.`,
        details: [
          `Action Check Penalty: ${node.getAttribute("AP") || "0"}`,
          `Toughness: ${node.getAttribute("Toughness") || "0"}`,
          `LI/HI/En: ${node.getAttribute("LI") || "0"} / ${node.getAttribute("HI") || "0"} / ${node.getAttribute("En") || "0"}`
        ],
        notes: specialNotes
      }),
      system: {
        quantity: 1,
        bulk: asNumber(node.getAttribute("Mass"), 0),
        price: asNumber(node.getAttribute("Cost"), 0),
        equipped: false,
        modifiers,
        availability: AVAILABILITY_MAP[asNumber(node.getAttribute("Availability"), 1)] ?? "com",
        progressLevel: String(asNumber(node.getAttribute("PL"), 0)),
        firepower: node.getAttribute("Toughness") === "2" ? "G" : "O",
        acp: actionPenalty,
        armor: {
          LI: String(node.getAttribute("LI") ?? "0"),
          HI: String(node.getAttribute("HI") ?? "0"),
          EN: String(node.getAttribute("En") ?? "0"),
          PSI: "0",
          cp: 0,
          speedAdjust: 0,
          skill: {}
        }
      },
      flags: {
        sourceId: node.getAttribute("SkillID") || "",
        importType: type
      }
    });
  });
}

function parseEquipmentItems(document, sourceName) {
  return Array.from(document.querySelectorAll("EquipmentList > EquipmentItem")).map((node) => {
    const name = node.getAttribute("Name") || "Imported Equipment";
    const type = mapEquipmentType(node.getAttribute("Class") || node.getAttribute("Category") || "");
    const sourceKey = normalizePublicationSource(node.getAttribute("Source"), sourceName);

    return buildBaseItemData({
      name,
      type,
      sourceKey,
      sourceLabel: node.getAttribute("Source") || sourceName,
      description: makeDescription({
        summary: `${name} imported from ${node.getAttribute("Source") || sourceName}.`,
        details: [
          `Category: ${node.getAttribute("Category") || ""}`,
          `Class: ${node.getAttribute("Class") || ""}`,
          `Quantity: ${node.getAttribute("Number") || "1"}`
        ]
      }),
      system: {
        quantity: asNumber(node.getAttribute("Number"), 1),
        bulk: asNumber(node.getAttribute("ExtMass"), asNumber(node.getAttribute("Mass"), 0)),
        price: asNumber(node.getAttribute("ExtCost"), asNumber(node.getAttribute("Cost"), 0)),
        level: asNumber(node.getAttribute("PL"), 0),
        equipped: false,
        attributes: {
          source: node.getAttribute("Source") || sourceName,
          pubnsource: sourceKey,
          availability: normalizeName(node.getAttribute("Availability") || "com").slice(0, 3) || "com",
          progressLevel: String(asNumber(node.getAttribute("PL"), 0))
        }
      },
      flags: {
        importType: type
      }
    });
  });
}

function parseSpeciesItems(document, sourceName) {
  return Array.from(document.querySelectorAll("SpeciesList > Species")).map((node) => {
    const name = getText(node, "Name") || "Imported Species";
    const sourceKey = normalizePublicationSource(getText(node, "Source"), sourceName);
    const specialNotes = getSpecialNotes(node);
    const abilities = {};

    for (const abilityId of ["STR", "DEX", "CON", "INT", "WIL", "PER"]) {
      const abilityNode = node.querySelector(abilityId);
      if (!abilityNode) {
        continue;
      }

      abilities[abilityId.toLowerCase()] = {
        min: asNumber(abilityNode.getAttribute("Min"), 4),
        max: asNumber(abilityNode.getAttribute("Max"), 14)
      };
    }

    const freeSkillIds = Array.from(node.querySelectorAll("FreeSkills > FreeSkill"))
      .map((skillNode) => asNumber(skillNode.getAttribute("ID"), null))
      .filter(Number.isFinite);

    const freeSkillCount = asNumber(node.querySelector("FreeSkills")?.getAttribute("Count"), freeSkillIds.length);

    return buildBaseItemData({
      name,
      type: "race",
      sourceKey,
      sourceLabel: getText(node, "Source") || sourceName,
      description: makeDescription({
        summary: `${name} imported from ${getText(node, "Source") || sourceName}.`,
        details: [
          `Action step: ${getText(node, "ActionStep") || "0"}`,
          `Free skill IDs: ${freeSkillIds.join(", ") || "none"}`,
          `Psionic: ${String(node.getAttribute("Psionic") ?? "False")}`
        ],
        notes: specialNotes
      }),
      system: {
        broadskillpoints: freeSkillCount,
        broadSkills: {},
        abilities
      },
      flags: {
        sourceId: node.getAttribute("ID") || "",
        freeSkillIds,
        importType: "race"
      }
    });
  });
}

function parseAchievementItems(document, sourceName) {
  return Array.from(document.querySelectorAll("Achievements > Achievement")).map((node) => {
    const name = node.getAttribute("Name") || "Imported Achievement";
    const sourceKey = normalizePublicationSource(node.getAttribute("Source"), sourceName);
    const specialNotes = getSpecialNotes(node);
    const professionRows = Array.from(node.querySelectorAll("AchievementProf"));
    const minLevel = professionRows.reduce((lowest, row) => {
      const value = asNumber(row.getAttribute("MinLevel"), null);
      if (value === null || value >= 99) {
        return lowest;
      }
      return lowest === null ? value : Math.min(lowest, value);
    }, null);
    const minPrice = professionRows.reduce((lowest, row) => {
      const value = asNumber(row.getAttribute("Price"), null);
      if (value === null || value <= 0) {
        return lowest;
      }
      return lowest === null ? value : Math.min(lowest, value);
    }, null);

    const system = {
      broadskillpoints: 0,
      skill: ""
    };

    const abilityMatch = name.match(/^(STR|DEX|CON|INT|WIL|PER)\s+Increase\s+(\d+)/i);
    if (abilityMatch) {
      system.abilityMod = {
        ability: abilityMatch[1].toLowerCase(),
        mod: asNumber(abilityMatch[2], 0)
      };
    }

    if (/^Action Check Bonus$/i.test(name)) {
      system.ACBonus = 1;
    }
    if (/^Action Check Increase$/i.test(name)) {
      system.ACIncrease = 1;
    }
    if (minLevel !== null) {
      system.minlevel = minLevel;
    }
    if (minPrice !== null) {
      system.xpcost = minPrice;
    }

    return buildBaseItemData({
      name,
      type: "achievement",
      sourceKey,
      sourceLabel: node.getAttribute("Source") || sourceName,
      description: makeDescription({
        summary: `${name} imported from ${node.getAttribute("Source") || sourceName}.`,
        details: [
          `Maximum purchases: ${node.getAttribute("Max") || "1"}`,
          `Minimum level: ${minLevel ?? "n/a"}`,
          `Minimum cost: ${minPrice ?? "n/a"}`
        ],
        notes: specialNotes
      }),
      system,
      flags: {
        importType: "achievement"
      }
    });
  });
}

function parseCyberwareItems(document, sourceName) {
  return Array.from(document.querySelectorAll("CyberwareList > CyberItem")).map((node) => {
    const name = node.getAttribute("Name") || "Imported Cyberware";
    const sourceKey = normalizePublicationSource(node.getAttribute("Source"), sourceName);
    const specialNotes = getSpecialNotes(node);
    const quality = asNumber(node.getAttribute("Quality"), null);

    return buildBaseItemData({
      name: quality ? `${name} Mk ${quality}` : name,
      type: "augmentation",
      sourceKey,
      sourceLabel: node.getAttribute("Source") || sourceName,
      description: makeDescription({
        summary: `${name} imported from ${node.getAttribute("Source") || sourceName}.`,
        details: [
          `Quality: ${node.getAttribute("Quality") || "1"}`,
          `Size: ${node.getAttribute("Size") || "0"}`,
          `Needs skill: ${node.getAttribute("NeedSkill") || "False"}`,
          `Nano compatible: ${node.getAttribute("NanoComp") || "False"}`
        ],
        notes: specialNotes
      }),
      system: {
        quantity: 1,
        bulk: asNumber(node.getAttribute("Mass"), 0),
        price: asNumber(node.getAttribute("Cost"), 0),
        level: asNumber(node.getAttribute("PL"), 0),
        type: "cybernetic",
        hide: "0",
        skill: "",
        progressLevel: String(asNumber(node.getAttribute("PL"), 0)),
        attributes: {
          source: node.getAttribute("Source") || sourceName,
          pubnsource: sourceKey,
          progressLevel: String(asNumber(node.getAttribute("PL"), 0)),
          availability: "com"
        }
      },
      flags: {
        importType: "augmentation"
      }
    });
  });
}

function parsePsionicItems(document, sourceName) {
  const psiType = asNumber(document.documentElement?.getAttribute?.("PsiType"), 0);
  const collectionSource = document.documentElement?.getAttribute?.("Name") || sourceName;

  return Array.from(document.querySelectorAll("Skills > Skill")).map((node) => {
    const name = node.getAttribute("Name") || "Imported Psionic Skill";
    const statId = asNumber(node.getAttribute("StatID"), 0);
    const ability = ABILITY_BY_STAT_ID[statId] ?? "wil";
    const isBroad = asNumber(node.getAttribute("Type"), 1) === 0;
    const sourceValue = node.getAttribute("Source") || collectionSource || sourceName;
    const sourceKey = normalizePublicationSource(sourceValue, sourceName);

    return buildBaseItemData({
      name,
      type: "psionic",
      sourceKey,
      sourceLabel: sourceValue,
      description: makeDescription({
        summary: `${name} imported from ${sourceValue}.`,
        details: [
          `Broad skill: ${isBroad ? "yes" : "no"}`,
          `Ability: ${ability.toUpperCase()}`,
          `Base cost: ${node.getAttribute("BasePrice") || "0"}`,
          `Energy: ${node.getAttribute("Energy") || "-"}`
        ]
      }),
      system: {
        ability,
        isBroad,
        untrained: String(node.getAttribute("Untrained") ?? "False") === "True",
        name: sourceKey,
        psitype: psiType,
        energy: node.getAttribute("Energy") || "",
        fxsource: asNumber(node.getAttribute("FXSource"), 0),
        id: asNumber(node.getAttribute("ID"), 0),
        statid: statId,
        custom: false,
        broadid: asNumber(node.getAttribute("BroadID"), 0),
        baseCost: asNumber(node.getAttribute("BasePrice"), 0),
        multi: String(node.getAttribute("Multi") ?? "False") === "True",
        customname: false,
        professions: node.getAttribute("Professions") || "",
        rank: 0,
        step: 0,
        label: name
      },
      flags: {
        importType: "psionic"
      }
    });
  });
}

function tryParseJsonSource(rawText) {
  try {
    return JSON.parse(rawText);
  } catch (_error) {
    return null;
  }
}

function asBoolean(value, fallback = false) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true") return true;
    if (normalized === "false") return false;
  }

  return fallback;
}

function buildSlugFromName(name) {
  return normalizeName(name).replace(/\s+/g, "-");
}

function normalizeStarshipTypeKey(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function inferSfrpgStarshipTypeFromName(name) {
  const normalizedName = normalizeName(name);
  if (!normalizedName) {
    return null;
  }

  if (/\bshield\b/.test(normalizedName)) return "starshipShield";
  if (/\barmor\b|\barmour\b/.test(normalizedName)) return "starshipArmor";
  if (/\bweapon\b|\bturret\b|\bcannon\b|\blaser\b|\bmissile\b|\btorpedo\b|\brailgun\b/.test(normalizedName)) return "starshipWeapon";
  if (/\bsensor\b|\bradar\b|\bscanner\b|\bem detector\b|\bmass detector\b/.test(normalizedName)) return "starshipSensor";
  if (/\bengine\b|\bthruster\b|\bdrive\b/.test(normalizedName)) return "starshipThruster";
  if (/\breactor\b|\bpower core\b|\bpower\b/.test(normalizedName)) return "starshipPowerCore";
  if (/\bcomputer\b/.test(normalizedName)) return "starshipComputer";
  if (/\bcrew\b|\bquarters\b|\blife support\b|\bautosupport\b/.test(normalizedName)) return "starshipCrewQuarter";
  if (/\bsecurity\b|\block\b|\bairlock\b/.test(normalizedName)) return "starshipSecuritySystem";
  if (/\bbay\b|\bhangar\b/.test(normalizedName)) return "starshipExpansionBay";
  if (/\bcountermeasure\b|\bdefen[cs]e\b|\bjammer\b/.test(normalizedName)) return "starshipDefensiveCountermeasure";
  if (/\bbulkhead\b/.test(normalizedName)) return "starshipReinforcedBulkhead";
  if (/\bhull\b/.test(normalizedName)) return "starshipFortifiedHull";

  return "starshipOtherSystem";
}

export function resolveSfrpgStarshipType(sourceItem) {
  const rawType = String(sourceItem?.type ?? "");
  if (SFRPG_STARSHIP_ITEM_TYPE_SET.has(rawType)) {
    return { targetType: rawType, via: "direct" };
  }

  const alias = ALTERNITY_STARSHIP_ITEM_TYPE_ALIASES.get(normalizeStarshipTypeKey(rawType));
  if (alias) {
    return { targetType: alias, via: "alias" };
  }

  if (!rawType || normalizeStarshipTypeKey(rawType).startsWith("starship")) {
    const inferred = inferSfrpgStarshipTypeFromName(sourceItem?.name);
    if (inferred) {
      return { targetType: inferred, via: "name" };
    }
  }

  return { targetType: null, via: "unsupported" };
}

function mapStarshipSizeToSfrpg(value) {
  const normalized = normalizeName(value);
  if (!normalized) return "medium";

  const sizeMap = {
    ultralight: "tiny",
    light: "small",
    medium: "medium",
    heavy: "large",
    superheavy: "huge"
  };

  return sizeMap[normalized] ?? normalized;
}

function mapStarshipManeuverabilityToSfrpg(value) {
  const asText = String(value ?? "").trim().toLowerCase();
  const allowed = new Set(["clumsy", "poor", "average", "good", "perfect"]);
  if (allowed.has(asText)) {
    return asText;
  }

  const numeric = asNumber(value, null);
  if (numeric === null) {
    return "average";
  }
  if (numeric <= 0) return "clumsy";
  if (numeric === 1) return "poor";
  if (numeric === 2) return "average";
  if (numeric === 3) return "good";
  return "perfect";
}

function normalizeDescription(description) {
  return {
    value: String(description?.value ?? ""),
    chat: String(description?.chat ?? ""),
    short: String(description?.short ?? ""),
    unidentified: String(description?.unidentified ?? ""),
    gmNotes: String(description?.gmNotes ?? description?.gmnotes ?? "")
  };
}

function createSfrpgItemBaseFromAlternityItem(sourceItem, targetType) {
  const sourceSystem = sourceItem?.system ?? {};
  return {
    name: sourceItem?.name || "Imported Starship Item",
    type: String(targetType || sourceItem?.type || "starshipOtherSystem"),
    img: sourceItem?.img || "icons/svg/item-bag.svg",
    system: {
      slug: buildSlugFromName(sourceItem?.name),
      modifiers: Array.isArray(sourceSystem.modifiers) ? foundry.utils.deepClone(sourceSystem.modifiers) : [],
      source: String(sourceSystem.source ?? sourceSystem.attributes?.source ?? ""),
      description: normalizeDescription(sourceSystem.description)
    },
    flags: {
      [MODULE_ID]: {
        importedAt: new Date().toISOString(),
        importKind: "item-json-starship",
        sourceLabel: String(sourceItem?.name ?? ""),
        sourceSystemId: "Alternityd100"
      }
    }
  };
}

function getTargetLockBonusValue(value) {
  if (Number.isFinite(value)) {
    return Number(value);
  }

  if (!value || typeof value !== "object") {
    return 0;
  }

  const sensorOrder = ["radar", "laser", "mass", "thermal", "psi"];
  for (const key of sensorOrder) {
    const numeric = asNumber(value?.[key]?.value, null);
    if (numeric !== null) {
      return numeric;
    }
  }

  return 0;
}

function normalizeTargetLockBonusNumber(value, fallback = 0) {
  const numeric = asNumber(value, getTargetLockBonusValue(value));
  const safe = Number.isFinite(numeric) ? numeric : fallback;
  return Math.max(0, safe);
}

function normalizeStarshipRangeChoice(value, fallback = "none") {
  const asText = String(value ?? "").trim().toLowerCase();
  if (STARSHIP_RANGE_CHOICES.has(asText)) {
    return asText;
  }

  if (value && typeof value === "object") {
    const hasLong = asNumber(value.long, 0) > 0 || asNumber(value.extreme, 0) > 0;
    const hasMedium = asNumber(value.medium, 0) > 0;
    const hasShort = asNumber(value.short, 0) > 0;
    if (hasLong) return "long";
    if (hasMedium) return "medium";
    if (hasShort) return "short";
  }

  const numeric = asNumber(value, null);
  if (numeric !== null && numeric > 0) {
    return "short";
  }

  return fallback;
}

function normalizeStarshipWeaponClassChoice(value, fallback = "light") {
  const asText = String(value ?? "").trim().toLowerCase();
  return STARSHIP_WEAPON_CLASS_CHOICES.has(asText) ? asText : fallback;
}

function normalizeStarshipWeaponTypeChoice(value, fallback = "direct") {
  const asText = String(value ?? "").trim().toLowerCase();
  return STARSHIP_WEAPON_TYPE_CHOICES.has(asText) ? asText : fallback;
}

function normalizeStarshipArcChoice(value, fallback = "") {
  const asText = String(value ?? "").trim().toLowerCase();
  if (STARSHIP_ARC_CHOICES.has(asText)) {
    return asText;
  }

  const arcAliasMap = new Map([
    ["f", "forward"],
    ["forward", "forward"],
    ["s", "starboard"],
    ["starboard", "starboard"],
    ["a", "aft"],
    ["aft", "aft"],
    ["p", "port"],
    ["port", "port"],
    ["t", "turret"],
    ["turret", "turret"]
  ]);

  if (arcAliasMap.has(asText)) {
    return arcAliasMap.get(asText);
  }

  return fallback;
}

function normalizeStarshipMount(value) {
  const defaultMount = { arc: "", mounted: false };
  if (!value || typeof value !== "object") {
    return defaultMount;
  }

  let arc = normalizeStarshipArcChoice(value.arc, "");
  if (!arc && value.arc && typeof value.arc === "object") {
    const orderedArcs = ["forward", "starboard", "aft", "port", "turret"];
    for (const key of orderedArcs) {
      const marker = value.arc[key];
      if (marker === true || asNumber(marker, 0) > 0) {
        arc = key;
        break;
      }
    }
  }

  return {
    arc,
    mounted: asBoolean(value.mounted, false)
  };
}

function normalizeWeaponMounts(mounts) {
  const defaultFacing = {
    capitalSlots: 0,
    heavySlots: 0,
    lightSlots: 0,
    spinalSlots: 0
  };

  const facings = ["forward", "aft", "port", "starboard", "turret"];
  const normalized = {};
  for (const facing of facings) {
    normalized[facing] = {
      capitalSlots: asNumber(mounts?.[facing]?.capitalSlots, defaultFacing.capitalSlots) ?? 0,
      heavySlots: asNumber(mounts?.[facing]?.heavySlots, defaultFacing.heavySlots) ?? 0,
      lightSlots: asNumber(mounts?.[facing]?.lightSlots, defaultFacing.lightSlots) ?? 0,
      spinalSlots: asNumber(mounts?.[facing]?.spinalSlots, defaultFacing.spinalSlots) ?? 0
    };
  }

  return normalized;
}

function buildGenericStarshipSystemFields(sourceSystem) {
  const copied = {};
  const optionalKeys = [
    "cost",
    "costMultipliedBySize",
    "isPowered",
    "pcu",
    "description",
    "source",
    "modifiers",
    "bhpCost",
    "location",
    "targetLockBonus",
    "armorBonus",
    "targetLockPenalty",
    "turnDistancePenalty",
    "defenseValue",
    "isDeflector",
    "regeneration",
    "shieldPoints",
    "weaponType",
    "speed",
    "ftlRange",
    "range",
    "specialMaterials"
  ];

  for (const key of optionalKeys) {
    if (!Object.hasOwn(sourceSystem, key)) {
      continue;
    }

    if (key === "targetLockBonus") {
      copied.targetLockBonus = normalizeTargetLockBonusNumber(sourceSystem.targetLockBonus, 0);
      continue;
    }

    if (key === "range") {
      copied.range = normalizeStarshipRangeChoice(sourceSystem.range, "none");
      continue;
    }

    copied[key] = foundry.utils.deepClone(sourceSystem[key]);
  }

  return copied;
}

export function convertAlternityStarshipItemToSfrpg(sourceItem, targetType) {
  const itemType = String(targetType ?? sourceItem?.type ?? "");
  const sourceSystem = sourceItem?.system ?? {};
  const converted = createSfrpgItemBaseFromAlternityItem(sourceItem, itemType);

  if (itemType === "starshipFrame") {
    converted.system = {
      ...converted.system,
      isPowered: asBoolean(sourceSystem.isPowered, false),
      pcu: asNumber(sourceSystem.pcu, null),
      cost: asNumber(sourceSystem.cost, null),
      crew: {
        minimum: asNumber(sourceSystem.crew?.minimum, 0) ?? 0,
        maximum: asNumber(sourceSystem.crew?.maximum, 0) ?? 0
      },
      damageThreshold: {
        base: asNumber(sourceSystem.damageThreshold?.base, 0) ?? 0
      },
      expansionBays: asNumber(sourceSystem.expansionBays, 0) ?? 0,
      hitpoints: {
        base: asNumber(sourceSystem.hitpoints?.base, asNumber(sourceSystem.hullPoints?.base, 0)) ?? 0,
        increment: asNumber(sourceSystem.hitpoints?.increment, 0) ?? 0
      },
      maneuverability: mapStarshipManeuverabilityToSfrpg(sourceSystem.maneuverability),
      size: mapStarshipSizeToSfrpg(sourceSystem.size),
      weaponMounts: normalizeWeaponMounts(sourceSystem.weaponMounts)
    };
    return converted;
  }

  if (itemType === "starshipArmor") {
    converted.system = {
      ...converted.system,
      specialMaterials: {
        abysium: false,
        adamantine: false,
        coldiron: false,
        diatha: false,
        djezet: false,
        horacalcum: false,
        inubrix: false,
        khefak: false,
        noqual: false,
        nyblantine: false,
        purplecores: false,
        siccatite: false,
        silver: false,
        voidglass: false
      },
      cost: asNumber(sourceSystem.cost, null),
      costMultipliedBySize: asBoolean(sourceSystem.costMultipliedBySize, false),
      armorBonus: asNumber(sourceSystem.armorBonus, null),
      targetLockPenalty: asNumber(sourceSystem.targetLockPenalty, null),
      turnDistancePenalty: asNumber(sourceSystem.turnDistancePenalty, null)
    };
    return converted;
  }

  if (itemType === "starshipShield") {
    converted.system = {
      ...converted.system,
      cost: asNumber(sourceSystem.cost, null),
      costMultipliedBySize: asBoolean(sourceSystem.costMultipliedBySize, false),
      isPowered: asBoolean(sourceSystem.isPowered, false),
      pcu: asNumber(sourceSystem.pcu, null),
      armorBonus: asNumber(sourceSystem.armorBonus, 0) ?? 0,
      defenseValue: asNumber(sourceSystem.defenseValue, 0) ?? 0,
      isDeflector: asBoolean(sourceSystem.isDeflector, false),
      regeneration: asNumber(sourceSystem.regeneration, 0) ?? 0,
      shieldPoints: asNumber(sourceSystem.shieldPoints, 0) ?? 0,
      targetLockBonus: normalizeTargetLockBonusNumber(sourceSystem.targetLockBonus, 0)
    };
    return converted;
  }

  if (itemType === "starshipWeapon") {
    converted.system = {
      ...converted.system,
      ...buildGenericStarshipSystemFields(sourceSystem),
      mount: normalizeStarshipMount(sourceSystem.mount),
      class: normalizeStarshipWeaponClassChoice(sourceSystem.class, "light"),
      range: normalizeStarshipRangeChoice(sourceSystem.range, "none"),
      weaponType: normalizeStarshipWeaponTypeChoice(sourceSystem.weaponType, "direct")
    };
    return converted;
  }

  if (itemType === "starshipSensor") {
    converted.system = {
      ...converted.system,
      ...buildGenericStarshipSystemFields(sourceSystem),
      range: normalizeStarshipRangeChoice(sourceSystem.range, "none")
    };
    return converted;
  }

  if (itemType === "starshipDefensiveCountermeasure") {
    converted.system = {
      ...converted.system,
      ...buildGenericStarshipSystemFields(sourceSystem),
      targetLockBonus: normalizeTargetLockBonusNumber(sourceSystem.targetLockBonus, 0)
    };
    return converted;
  }

  if (SFRPG_STARSHIP_ITEM_TYPE_SET.has(itemType)) {
    converted.system = {
      ...converted.system,
      ...buildGenericStarshipSystemFields(sourceSystem)
    };
    return converted;
  }

  return null;
}

function parseAlternityStarshipJsonSource(rawText, sourceName) {
  const parsed = tryParseJsonSource(rawText);
  if (!parsed) {
    throw new Error(`The JSON in ${sourceName || "input"} could not be parsed.`);
  }

  const entries = Array.isArray(parsed) ? parsed : [parsed];
  const items = [];
  const warnings = [];

  for (const entry of entries) {
    if (!entry || typeof entry !== "object") {
      warnings.push(`Skipped non-object JSON entry in ${sourceName}.`);
      continue;
    }

    const sourceSystemId = String(entry?._stats?.systemId ?? entry?._stats?.exportSource?.systemId ?? "");
    if (sourceSystemId !== "Alternityd100") {
      warnings.push(`Skipped ${entry?.name || "unnamed item"} in ${sourceName}; source system is ${sourceSystemId || "unknown"}, expected Alternityd100.`);
      continue;
    }

    const { targetType, via } = resolveSfrpgStarshipType(entry);
    if (!targetType) {
      warnings.push(`Skipped ${entry?.name || "unnamed item"} in ${sourceName}; unsupported starship item type ${entry?.type || "(unknown)"}.`);
      continue;
    }

    const converted = convertAlternityStarshipItemToSfrpg(entry, targetType);
    if (!converted) {
      warnings.push(`Failed to convert ${entry?.name || "unnamed item"} in ${sourceName}.`);
      continue;
    }

    if (via === "alias") {
      warnings.push(`Mapped Alternity type ${entry?.type || "(unknown)"} to SFRPG type ${targetType} for ${entry?.name || "unnamed item"}.`);
    } else if (via === "name") {
      warnings.push(`Inferred SFRPG type ${targetType} for ${entry?.name || "unnamed item"} (source type: ${entry?.type || "(unknown)"}).`);
    }

    items.push(converted);
  }

  return { items, warnings };
}

function parseItemSource(rawText, sourceName) {
  const document = new DOMParser().parseFromString(rawText, "text/xml");
  if (document.querySelector("parsererror")) {
    throw new Error(`The XML in ${sourceName || "pasted input"} could not be parsed.`);
  }

  const rootName = document.documentElement?.nodeName;
  switch (rootName) {
    case "AttackForms":
      return { rootName, items: parseWeaponItems(document, sourceName) };
    case "ArmorList":
      return { rootName, items: parseArmorItems(document, sourceName) };
    case "Equipment":
      return { rootName, items: parseEquipmentItems(document, sourceName) };
    case "SpeciesList":
      return { rootName, items: parseSpeciesItems(document, sourceName) };
    case "Achievements":
      return { rootName, items: parseAchievementItems(document, sourceName) };
    case "CyberwareList":
      return { rootName, items: parseCyberwareItems(document, sourceName) };
    case "Skills": {
      const skillReferences = parseSkillCatalogDocument(document);
      const psiType = asNumber(document.documentElement?.getAttribute?.("PsiType"), 0);
      if (psiType > 0) {
        return { rootName, items: parsePsionicItems(document, sourceName), skillReferences };
      }

      return { rootName, items: [], skillReferences, referenceOnly: true };
    }
    default:
      throw new Error(`Unsupported item XML root ${rootName || "(unknown)"} in ${sourceName || "input"}.`);
  }
}

function getFolderLabel(itemType) {
  return ITEM_FOLDER_LABELS[itemType] ?? titleCase(itemType);
}

function getProgressLevelFolderName(itemData) {
  const rawValue = String(itemData?.system?.progressLevel ?? "").trim();
  const match = rawValue.match(/(?:pl)?\s*(\d+)/i);
  return `PL${match?.[1] ?? "0"}`;
}

function findFolder(name, parentId = null) {
  return game.folders?.find((folder) => folder.type === "Item" && folder.name === name && (folder.folder?.id ?? null) === parentId) ?? null;
}

async function ensureFolder(name, parentId = null) {
  const existing = findFolder(name, parentId);
  if (existing) {
    return existing;
  }

  return Folder.create({
    name,
    type: "Item",
    folder: parentId
  });
}

async function ensureImportFolders(rootFolderName, progressLevels) {
  const rootFolder = await ensureFolder(rootFolderName || "Imported Alternity Items", null);
  const folderIdsByProgressLevel = {};

  for (const progressLevel of progressLevels) {
    const folder = await ensureFolder(progressLevel, rootFolder.id);
    folderIdsByProgressLevel[progressLevel] = folder.id;
  }

  return { rootFolder, folderIdsByProgressLevel };
}

function renderImportSummary(createdItems, warnings, rootFolderName) {
  const counts = new Map();
  for (const item of createdItems) {
    const folderName = item.folder?.name || "Unfiled";
    counts.set(folderName, (counts.get(folderName) ?? 0) + 1);
  }

  const countLines = Array.from(counts.entries())
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map(([folderName, count]) => `<li>${escapeHtml(folderName)}: ${count}</li>`)
    .join("");

  const warningLines = warnings.length
    ? `<ul>${warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join("")}</ul>`
    : "<p>No warnings.</p>";

  new Dialog({
    title: "Imported Alternity Items",
    content: `
      <div class="alternity-importer-summary">
        <p><strong>${createdItems.length}</strong> items were imported into <strong>${escapeHtml(rootFolderName)}</strong>.</p>
        <h3>Created Item Folders</h3>
        <ul>${countLines}</ul>
        <h3>Warnings and Review Notes</h3>
        ${warningLines}
      </div>
    `,
    buttons: {
      ok: {
        label: "Close"
      }
    }
  }).render(true);
}

export async function importItemSources(sources, options = {}) {
  const importFormat = options.format === "alternity-starship-json" ? "alternity-starship-json" : "xml";
  const normalizedSources = Array.isArray(sources) ? sources : [];
  if (!normalizedSources.length) {
    throw new Error(importFormat === "alternity-starship-json"
      ? "No JSON sources were supplied for item import."
      : "No XML sources were supplied for item import.");
  }

  const warnings = [];
  const pendingItems = [];
  const additionalSkillReferences = [];

  for (const source of normalizedSources) {
    const sourceName = source?.name || (importFormat === "alternity-starship-json" ? "pasted.json" : "pasted.xml");
    const rawText = String(source?.rawText ?? "");
    if (!rawText.trim()) {
      warnings.push(`Skipped empty source ${sourceName}.`);
      continue;
    }

    try {
      if (importFormat === "alternity-starship-json") {
        const parsed = parseAlternityStarshipJsonSource(rawText, sourceName);
        if (parsed.warnings?.length) {
          warnings.push(...parsed.warnings);
        }
        if (!parsed.items.length) {
          warnings.push(`No importable starship items were found in ${sourceName}.`);
          continue;
        }

        pendingItems.push(...parsed.items);
      } else {
        const parsed = parseItemSource(rawText, sourceName);
        if (parsed.skillReferences?.length) {
          additionalSkillReferences.push(...parsed.skillReferences);
        }

        if (parsed.referenceOnly) {
          continue;
        }

        if (!parsed.items.length) {
          warnings.push(`No items were found in ${sourceName}.`);
          continue;
        }

        pendingItems.push(...parsed.items);
      }
    } catch (error) {
      warnings.push(error.message || `Failed to import ${sourceName}.`);
    }
  }

  if (!pendingItems.length) {
    throw new Error(importFormat === "alternity-starship-json"
      ? "No importable starship items were found in the supplied JSON files."
      : "No importable items were found in the supplied XML files.");
  }

  if (importFormat === "xml") {
    await applySkillRequirements(pendingItems, warnings, additionalSkillReferences);
    await applySpeciesFreeSkillMappings(pendingItems, warnings, additionalSkillReferences);
  }

  const progressLevels = [...new Set(pendingItems.map((item) => getProgressLevelFolderName(item)))];
  const rootFolderName = options.rootFolderName || "Imported Alternity Items";
  const { folderIdsByProgressLevel } = await ensureImportFolders(rootFolderName, progressLevels);

  const createdItems = await Item.createDocuments(pendingItems.map((itemData) => ({
    ...itemData,
    folder: folderIdsByProgressLevel[getProgressLevelFolderName(itemData)] ?? null
  })));

  renderImportSummary(createdItems, warnings, rootFolderName);
  return { items: createdItems, warnings };
}