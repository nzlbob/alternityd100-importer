import { convertAlternityStarshipItemToSfrpg, resolveSfrpgStarshipType } from "./item-importer-core.js?build=20260401b";

const MODULE_ID = "alternityd100-importer";
const IMPORT_SOURCE = "Alternity Importer";

const EFFECT_TYPE = {
  initiative: "initiative",
  actions: "actions",
  hitPoints: "hit-points",
  skill: "skill",
  specificSpeed: "specific-speed"
};

const MODIFIER_TYPE = {
  constant: "constant",
  untyped: "untyped"
};

const STEP_DIE_VALUES = new Map([
  ["-1d20", -5],
  ["-1d12", -4],
  ["-1d8", -3],
  ["-1d6", -2],
  ["-1d4", -1],
  ["+d0", 0],
  ["+1d4", 1],
  ["+d4", 1],
  ["+1d6", 2],
  ["+d6", 2],
  ["+1d8", 3],
  ["+d8", 3],
  ["+1d12", 4],
  ["+d12", 4],
  ["+1d20", 5],
  ["+d20", 5],
  ["+2d20", 6],
  ["+3d20", 7]
]);

const DAMAGE_TYPE_MAP = {
  0: "stu",
  1: "stu",
  2: "wou",
  3: "mor"
};

const AVAILABILITY_MAP = {
  0: "any",
  1: "com",
  2: "con",
  3: "mil",
  4: "res"
};

const OCR_ABILITY_LABELS = {
  str: ["STR", "STH", "5TH", "5TR", "STA"],
  dex: ["DEX"],
  con: ["CON"],
  int: ["INT"],
  wil: ["WIL"],
  per: ["PER"]
};

const PACK_INDEX_CACHE = new Map();
let characterSkillCatalogPromise = null;
let rawWeaponPackPromise = null;
let walterXmlCatalogPromise = null;
let actorConversionSpecPromise = null;
const IMPORTER_BUILD_STAMP = "20260401b-console-trace";
const OCR_SKILL_ALIASES = {
  armorop: ["armor"],
  powerar: ["powered"],
  heavywe: ["heavy weapons", "heavy"],
  meleewe: ["melee weapons", "melee"],
  unarmat: ["unarmed", "unarmed attack", "unarmed-power"],
  powerwe: ["powered weapon", "powered"],
  powerma: ["power martial arts", "martial arts", "power"],
  moderra: ["modern"],
  pisto: ["pistol"],
  rifle: ["rifle"],
  smg: ["smg"],
  lifesc: ["life"],
  physisc: ["physical"],
  technsc: ["technical"],
  vehicop: ["vehicle"],
  steal: ["stealth"],
  survi: ["survival"],
  busin: ["business"],
  demol: ["demolitions"],
  aware: ["awareness"],
  cultu: ["culture"],
  decep: ["deception"],
  interact: ["interaction"],
  leade: ["leadership"],
  firstai: ["first aid"],
  lawen: ["enforcement"],
  courtpr: ["court"],
  securde: ["devices"],
  protepr: ["protocols"],
  speclan: ["language"],
  speakl: ["stellar nation", "verge system", "interstellar affairs"],
  biolo: ["biology"],
  botan: ["botany"],
  xenol: ["xenology"],
  zoolo: ["zoology"],
  chemi: ["chemistry"],
  physi: ["physics"],
  plane: ["planetology"],
  burea: ["bureaucracy"],
  manag: ["management"],
  intui: ["intuition"],
  perce: ["perception"],
  interro: ["interrogate"],
  searc: ["search"],
  etiqu: ["etiquette"],
  bluff: ["bluff"],
  bribe: ["bribe"],
  barga: ["bargain"],
  charm: ["charm"],
  intim: ["intimidate"],
  taunt: ["taunt"],
  juryr: ["juryrig"],
  repai: ["repair"],
  technkn: ["technical knowledge", "knowledge"],
  brawl: ["brawl"],
  shado: ["shadow"],
  landve: ["land"],
  spaceve: ["space"],
  compusc: ["computer"],
  compuop: ["computer"],
  commu: ["communications"],
  senso: ["sensors"],
  driveas: ["drivespace"],
  systeas: ["system"]
};

const OCR_LABEL_TO_ALTERNITY_KEY = {
  "acrobatics": "acrob",
  "dodge": "dodge",
  "vehicle operation": "vehicop",
  "movement": "movem",
  "stamina": "stami",
  "endurance": "endur",
  "computer science": "compusc",
  "life science": "lifesc",
  "genetics": "genet",
  "xenology": "xenol",
  "medical science": "medicsc",
  "surgery": "surge",
  "system operation": "systeop",
  "weapons": "weapo",
  "awareness": "aware",
  "resolve": "resol",
  "interaction": "interact",
  "intimidate": "intim",
  "unarmed attack": "unarmat",
  "brawl": "brawl",
  "modern": "moderra",
  "pistol": "pisto",
  "rifle": "rifle",
  "smg": "smg",
  "technological science": "technsc",
  "techno organic science": "technsc",
  "technical knowledge": "technkn",
  "repair": "repai",
  "first aid": "firstai",
  "knowledge": "technkn"
};

const ALTERNITY_KEY_TO_SFRPG_SKILL_ID = {
  athle: "ath",
  climb: "ath",
  jump: "ath",
  movem: "ath",
  race: "ath",
  swim: "ath",
  stami: "ath",
  endur: "ath",
  acrob: "acr",
  dared: "acr",
  defenma: "acr",
  dodge: "acr",
  fall: "acr",
  fligh: "acr",
  zerogtr: "acr",
  vehicop: "pil",
  airve: "pil",
  landve: "pil",
  spaceve: "pil",
  waterve: "pil",
  driveas: "pil",
  systeas: "pil",
  navig: "pil",
  surfa: "pil",
  compusc: "com",
  hacki: "com",
  hardw: "com",
  progr: "com",
  compuop: "com",
  commu: "com",
  senso: "com",
  systeop: "com",
  medicsc: "med",
  foren: "med",
  medickn: "med",
  psych: "med",
  surge: "med",
  treat: "med",
  xenom: "med",
  firstai: "med",
  lifesc: "lsc",
  biolo: "lsc",
  botan: "lsc",
  genet: "lsc",
  xenol: "lsc",
  zoolo: "lsc",
  physisc: "phs",
  astro: "phs",
  chemi: "phs",
  physi: "phs",
  plane: "phs",
  aware: "per",
  perce: "per",
  searc: "per",
  interact: "dip",
  diplo: "dip",
  etiqu: "dip",
  firstenc: "dip",
  barga: "dip",
  charm: "dip",
  interv: "dip",
  leade: "dip",
  comma: "dip",
  inspi: "dip",
  bribe: "dip",
  seduc: "dip",
  interro: "int",
  intim: "int",
  taunt: "int",
  resol: "sen",
  survi: "sur",
  trail: "sur",
  survitr: "sur",
  track: "sur",
  technsc: "eng",
  technkn: "eng",
  inven: "eng",
  juryr: "eng",
  repai: "eng",
  lockp: "eng",
  protepr: "eng",
  securde: "eng",
  secur: "eng",
  demol: "eng",
  disar: "eng",
  scrat: "eng",
  setexp: "eng"

};

const LEGACY_WALTER_EXTENSIONS = new Set(["ahf", "ahl", "ahv"]);

const VARIABLE_COST_PERKS = new Set([
  "heightened ability",
  "identity",
  "superior talent"
]);

const VARIABLE_COST_FLAWS = new Set([
  "clueless",
  "infamy",
  "obsessed",
  "old injury",
  "phobia",
  "possessed",
  "powerful enemy",
  "primitive",
  "spineless",
  "temper"
]);

const WALTER_XML_CATALOG_FILES = {
  skills: [
    "skills_core.xml",
    "skills_Dark_Matter.xml",
    "skills_Dataware.xml",
    "skills_Gamma World.xml",
    "skills_Mindwalking.xml",
    "skills_Tangents.xml",
    "psiskills_core.xml",
    "psiskills_Dark_Matter.xml",
    "psiskills_Mindwalking.xml",
    "psiskills_Tangents.xml",
    "fxskills_Beyond Science.xml",
    "fxskills_Beyond Science_Dark_Matter.xml",
    "fxskills_Dark_Matter.xml"
  ],
  items: [
    "species.xml",
    "weapon_Core.xml",
    "weapon_DM AEG.xml",
    "weapon_Dragon 273.xml",
    "weapon_Externals.xml",
    "weapon_Gamma World.xml",
    "weapon_SD AEG.xml",
    "armor_Core.xml",
    "armor_DM AEG.xml",
    "armor_Gamma World.xml",
    "armor_SD AEG.xml",
    "equip_core.xml",
    "equip_SD AEG.xml",
    "cyberware.xml"
  ]
};

function normalizeName(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function cleanInlineText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .replace(/^[,;:\-\s]+|[,;:\-\s]+$/g, "")
    .trim();
}

function escapeRegExp(value) {
  return String(value ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toDisplayCase(value) {
  const cleaned = cleanInlineText(value).toLowerCase();
  if (!cleaned) {
    return "";
  }

  return cleaned.replace(/(^|[\s'’\-.(])([a-z])/g, (_match, prefix, letter) => `${prefix}${letter.toUpperCase()}`);
}

async function loadActorConversionSpec() {
  if (!actorConversionSpecPromise) {
    actorConversionSpecPromise = fetch(`modules/${MODULE_ID}/docs/SFRPG/alt-sfa-actor_conversion.json`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to load SFRPG actor conversion spec.");
        }
        return response.json();
      })
      .catch((error) => {
        actorConversionSpecPromise = null;
        throw error;
      });
  }

  return actorConversionSpecPromise;
}

function tryParseJsonSource(rawText) {
  const trimmed = String(rawText ?? "").trim();
  if (!trimmed.startsWith("{")) {
    return null;
  }

  try {
    return JSON.parse(trimmed);
  } catch (_error) {
    return null;
  }
}

function isAlternityActorExport(document) {
  return Boolean(
    document
    && typeof document === "object"
    && !Array.isArray(document)
    && document._stats?.systemId === "Alternityd100"
    && typeof document.type === "string"
    && document.system
  );
}

function getSfrpgAbilityKey(sourceKey, spec) {
  return spec?.abilityScoreMap?.keyRenames?.[sourceKey] ?? sourceKey;
}

function convertAbilityBaseScore(value, spec) {
  const numeric = asNumber(value, null);
  if (numeric === null) {
    return null;
  }

  const mapped = spec?.abilityScoreMap?.baseScores?.[String(numeric)];
  return asNumber(mapped, numeric);
}

function getJsonActorBiography(sourceActor) {
  return sourceActor?.system?.details?.biography?.value
    || sourceActor?.system?.details?.biography?.public
    || "";
}

function cloneJson(data) {
  return data ? foundry.utils.deepClone(data) : data;
}

function buildJsonImportProfile(sourceActor) {
  return {
    name: sourceActor.name || "Imported Actor",
    actorType: sourceActor.type,
    sourceFormat: "foundry-json",
    rawText: "",
    warnings: [],
    items: [],
    skills: [],
    system: cloneJson(sourceActor.system) ?? {},
    sourceActor
  };
}

function normalizeSfrpgItemType(typeHint) {
  if (typeHint === "profession") {
    return "class";
  }
  return typeHint;
}

function mapBroadSkillToClassProficiency(broadSkills = {}) {
  const proficiencies = {
    armor: {},
    weapon: {}
  };

  if (broadSkills.armorop) {
    proficiencies.armor.lgt = true;
  }
  if (broadSkills.meleewe) {
    proficiencies.weapon.bmelee = true;
  }
  if (broadSkills.heavywe) {
    proficiencies.weapon.hweap = true;
  }
  if (broadSkills.moderra) {
    proficiencies.weapon.sarms = true;
  }
  if (broadSkills.primira) {
    proficiencies.weapon.larms = true;
  }

  return proficiencies;
}

function collectEmbeddedBroadSkills(sourceActor) {
  const broadSkills = {};
  for (const item of sourceActor?.items ?? []) {
    const itemBroadSkills = item?.system?.broadSkills;
    if (!itemBroadSkills || typeof itemBroadSkills !== "object") {
      continue;
    }

    for (const [key, value] of Object.entries(itemBroadSkills)) {
      if (value) {
        broadSkills[key] = true;
      }
    }
  }

  return broadSkills;
}

function mergeClassProficiencies(target = {}, source = {}) {
  for (const [group, entries] of Object.entries(source)) {
    target[group] = target[group] ?? {};
    for (const [key, value] of Object.entries(entries ?? {})) {
      if (value) {
        target[group][key] = true;
      }
    }
  }
  return target;
}

function buildSfrpgRaceItemFromSourceItem(item) {
  const itemData = {
    name: item.name,
    type: "race",
    system: {
      description: {
        value: item.system?.description?.value || ""
      },
      modifiers: cloneJson(item.system?.modifiers) ?? [],
      size: String(item.system?.size || "medium").toLowerCase(),
      type: toDisplayCase(item.system?.type || "humanoid"),
      abilityMods: {
        parts: []
      }
    },
    flags: {
      [MODULE_ID]: {
        sourceItemType: item.type,
        importedFromFoundryJson: true
      },
      "sf-alternity": {
        species: {
          abilityRanges: cloneJson(item.system?.abilities) ?? {},
          maxSkillPointsAdjustment: asNumber(item.system?.broadskillpoints, 0) ?? 0
        }
      }
    }
  };

  return normalizeEmbeddedItemData(itemData);
}

function buildSfrpgClassItemFromSourceItem(item, actorBroadSkills = {}) {
  const sourceSystem = item.system ?? {};
  const broadSkills = {
    ...(sourceSystem.broadSkills ?? {}),
    ...actorBroadSkills
  };
  const proficiencies = mergeClassProficiencies(
    cloneJson(sourceSystem.proficiencies) ?? { armor: {}, weapon: {} },
    mapBroadSkillToClassProficiency(broadSkills)
  );

  const kas = sourceSystem.kas ? ({ wil: "wis", per: "cha" }[sourceSystem.kas] ?? sourceSystem.kas) : "";

  const itemData = {
    name: item.name,
    type: "class",
    system: {
      description: {
        value: sourceSystem.description?.value || ""
      },
      levels: asNumber(sourceSystem.levels, 1) ?? 1,
      bab: sourceSystem.bab || "moderate",
      fort: sourceSystem.fort || "slow",
      ref: sourceSystem.ref || sourceSystem.reflex || "slow",
      will: sourceSystem.will || "slow",
      hp: cloneJson(sourceSystem.hp) ?? { value: 1 },
      sp: cloneJson(sourceSystem.sp) ?? { value: 1 },
      kas,
      csk: cloneJson(sourceSystem.csk) ?? {},
      skillRanks: cloneJson(sourceSystem.skillRanks) ?? { value: 4 },
      proficiencies,
      isCaster: Boolean(sourceSystem.isCaster),
      spellsKnown: cloneJson(sourceSystem.spellsKnown) ?? {},
      spellsPerDay: cloneJson(sourceSystem.spellsPerDay) ?? {},
      modifiers: cloneJson(sourceSystem.modifiers) ?? []
    },
    flags: {
      [MODULE_ID]: {
        sourceItemType: item.type,
        importedFromFoundryJson: true,
        broadSkills: cloneJson(broadSkills)
      }
    }
  };

  return normalizeEmbeddedItemData(itemData);
}

function buildSfrpgClassItemFromProfessionCode(sourceActor, actorBroadSkills = {}) {
  const professionCode = cleanInlineText(sourceActor?.system?.details?.profession?.primary);
  if (!professionCode) {
    return null;
  }

  const professionOptions = sourceActor?.system?.charoptions?.profession ?? {};
  const professionLabel = professionOptions?.[professionCode]?.label || toDisplayCase(professionCode);
  const kasByProfession = {
    combatspec: "str",
    diplomat: "cha",
    freeagent: "dex",
    techop: "int",
    mindwalker: "wis"
  };

  return buildSfrpgClassItemFromSourceItem({
    name: professionLabel,
    type: "profession",
    system: {
      description: {
        value: ""
      },
      levels: 1,
      bab: professionCode === "combatspec" ? "full" : "moderate",
      fort: professionCode === "combatspec" ? "fast" : "slow",
      ref: professionCode === "freeagent" ? "fast" : "slow",
      will: professionCode === "diplomat" || professionCode === "mindwalker" ? "fast" : "slow",
      hp: { value: 1 },
      sp: { value: 1 },
      kas: kasByProfession[professionCode] ?? "str",
      csk: {},
      skillRanks: { value: 4 },
      proficiencies: {
        armor: {},
        weapon: {}
      },
      isCaster: false,
      spellsKnown: {},
      spellsPerDay: {},
      modifiers: []
    }
  }, actorBroadSkills);
}

function getAlternitySkillRank(skillData, includeVisibleBroadSkills) {
  const rank = asNumber(skillData?.ranks, null);
  if (rank !== null) {
    return rank;
  }
  if (includeVisibleBroadSkills && skillData?.isBroad && skillData?.show) {
    return 1;
  }
  return 0;
}

function applyHighestRankSkill(targetSkill, rank, npc2Abilities) {
  if (!targetSkill) {
    return;
  }

  const current = asNumber(targetSkill.ranks, 0) ?? 0;
  if (rank > current) {
    const ability = npc2Abilities?.[targetSkill.ability];
    const modifier = asNumber(ability?.mod, asNumber(ability?.base, 0)) ?? 0;
    targetSkill.ranks = Math.max(0, rank + modifier);
    targetSkill.enabled = true;
  }
}

function buildSfrpgSkillSetFromAlternitySkills(sourceSkills = {}, baseSkills = {}, npc2Abilities) {
  const targetSkills = cloneJson(baseSkills) ?? {};
  const includeVisibleBroadSkills = npc2Abilities === undefined;
  const groups = [
    { keys: ["athle", "climb", "jump", "movem", "race","throw", "swim","throwspec"], target: "ath" },
    { keys: ["acrob", "dared", "defenma", "dodge", "fall", "fligh", "zerogtr"], target: "acr" },
    { keys: ["steal", "hide", "shado", "sneak"], target: "ste" },
    { keys: ["aware", "perce", "searc"], target: "per" },
    { keys: ["compusc", "hacki", "hardw", "progr", "compuop", "commu", "senso"], target: "com" },
    { keys: ["demol", "disar", "scrat", "setexp", "secur", "protepr", "securde", "technsc", "inven", "juryr", "repai", "technkn", "lockp", "engin"], target: "eng" },
    { keys: ["medicsc", "foren", "medickn", "psych", "surge", "treat", "xenom", "firstai"], target: "med" },
    { keys: ["vehicop", "airve", "landve", "spaceve", "waterve", "driveas", "systeas", "navig", "surfa"], target: "pil" },
    { keys: ["cultu", "speclan"], target: "cul" },
    { keys: ["diplo", "etiqu", "firstenc", "interact", "barga", "charm", "interv", "leade", "comma", "inspi", "bribe", "seduc"], target: "dip" },
    { keys: ["interro", "intim", "taunt"], target: "int" },
    { keys: ["bluff", "gambl", "decep"], target: "blu" },
    { keys: ["survi", "trail", "survitr", "track"], target: "sur" },
    { keys: ["lifesc", "biolo", "botan", "genet", "xenol", "zoolo"], target: "lsc" },
    { keys: ["physisc", "astro", "chemi", "physi", "plane"], target: "phs" },
    { keys: ["tactics","infan","space","vehic"], target: "pro960" },
    { keys: ["meleewe","unarmat","blade","bludg","brawl","powerma"], target: "pro970" }, // Basic Melee" 
    { keys: ["powerwe"], target: "pro971" }, //Advanced Melee
    { keys: ["pisto","smg"], target: "pro972" }, //Small Arms "moderra",
    { keys: ["rifle"], target: "pro973" }, //Long Arms
    { keys: ["direcfi","heavywe","indirfi"], target: "pro974" },
    { keys: ["rifle"], target: "pro975" }, //Sniper Weapons
    { keys: ["primira","bow","cross","flint","sling","areaeff"], target: "pro977" }, //"Ranged Weapons"
    { keys: ["stami","endur","resispa"], target: "pro990" }, //Stamina
    { keys: ["resol","mentare","physire"], target: "pro991" }, //Resolve   
  ];

  for (const group of groups) {
    const rank = group.keys.reduce((highest, key) => {
      return Math.max(highest, getAlternitySkillRank(sourceSkills[key], includeVisibleBroadSkills));
    }, 0);
    applyHighestRankSkill(targetSkills[group.target], rank, npc2Abilities);
  }
console.log(targetSkills);
  return targetSkills;
}

function isCharacterLikeActorType(actorType) {
  return actorType === "character" || actorType === "npc2";
}

function convertNpc2AbilityBaseScore(value) {
  const numeric = asNumber(value, null);
  if (numeric === null) {
    return null;
  }


const modifier = Math.floor((numeric - 10) / 2);
return modifier;


  if (numeric <= 4) {
    return -2;
  }
  if (numeric <= 6) {
    return -1;
  }
  if (numeric <= 10) {
    return 0;
  }
  if (numeric <= 12) {
    return 1;
  }
  if (numeric <= 14) {
    return 2;
  }
  if (numeric <= 16) {
    return 3;
  }
  if (numeric <= 18) {
    return 4;
  }
  return 5;
}

function isWeaponSkillEntry(skillKey, skillData) {
  const key = String(skillKey ?? "").toLowerCase();
  const broadSkill = String(skillData?.broadSkill ?? "").toLowerCase();
  const weaponBroadSkills = new Set(["heavywe", "meleewe", "moderra", "primira", "unarmat"]);

  return weaponBroadSkills.has(key) || weaponBroadSkills.has(broadSkill);
}

function buildNpc2WeaponSkillsGmNotes(sourceActor) {
  const sourceSkills = sourceActor?.system?.skills ?? {};
  const lines = [];

  for (const [skillKey, skillData] of Object.entries(sourceSkills)) {
    if (!isWeaponSkillEntry(skillKey, skillData)) {
      continue;
    }

    const label = cleanInlineText(skillData?.label || skillKey || "Unknown Skill") || "Unknown Skill";
    const rank = asNumber(skillData?.ranks, null);
    const rankText = rank !== null ? ` rank ${rank}` : "";
    lines.push(`${label}${rankText}`);
  }

  if (!lines.length) {
    return "";
  }

  return ["Imported weapon skills:", ...lines.map((line) => `- ${line}`)].join("\n");
}

function resolveSfrpgJsonImportActorType(sourceActor, options = {}) {
  if (sourceActor?.type === "starship") {
    return "starship";
  }

  if (options.sfrpgActorType === "npc2") {
    return "npc2";
  }

  if (options.sfrpgActorType === "character") {
    return "character";
  }

  return sourceActor.type === "npc" ? "npc2" : "character";
}

function buildSfrpgStarshipActorDataFromSourceActor(sourceActor, folderId) {
  const sourceDetails = sourceActor?.system?.details ?? {};
  return {
    name: sourceActor.name,
    type: "starship",
    img: sourceActor.img || "icons/svg/mystery-man.svg",
    folder: folderId || null,
    system: {},
    flags: {
      [MODULE_ID]: {
        sourceFormat: "foundry-json",
        importedAt: new Date().toISOString(),
        sourceSystemId: sourceActor._stats?.systemId || "Alternityd100",
        sourceActorType: sourceActor.type,
        targetActorType: "starship",
        sourceCrewExcluded: true,
        sourceRole: String(sourceDetails.role || ""),
        sourceNotes: String(sourceDetails.notes || "")
      }
    }
  };
}

function buildSfrpgActorDataFromSourceActor(sourceActor, spec, folderId, options = {}) {
  const targetActorType = resolveSfrpgJsonImportActorType(sourceActor, options);
  if (targetActorType === "starship") {
    return buildSfrpgStarshipActorDataFromSourceActor(sourceActor, folderId);
  }

  const isNpc2Import = targetActorType === "npc2";
  const actorData = {
    name: sourceActor.name,
    type: targetActorType,
    img: sourceActor.img || "icons/svg/mystery-man.svg",
    folder: folderId || null,
    system: {},
    flags: {
      [MODULE_ID]: {
        sourceFormat: "foundry-json",
        importedAt: new Date().toISOString(),
        sourceSystemId: sourceActor._stats?.systemId || "Alternityd100",
        sourceActorType: sourceActor.type,
        targetActorType
      }
    }
  };

  const sourceAbilities = sourceActor.system?.abilities ?? {};
  const targetAbilityKeys = Object.entries(sourceAbilities);

console.log(sourceActor.system?.abilities)
  const conversionFormula = game.settings.get("sf-alternity", "abilityConversion");
  for (const [sourceKey, abilityData] of targetAbilityKeys) {
    const targetKey = getSfrpgAbilityKey(sourceKey, spec);


console.log("abilityData", abilityData)

const conversionMod =  abilityData?.base - 4

console.log("conversionMod", conversionMod)

    const base = isNpc2Import
      ? convertNpc2AbilityBaseScore(abilityData?.base + conversionMod)
      : convertAbilityBaseScore(abilityData?.base, spec);
    if (targetKey && base !== null) {
      foundry.utils.setProperty(actorData, `system.abilities.${targetKey}.base`, base);
    }
  }

  if (isNpc2Import) {
    const conBase = asNumber(sourceAbilities?.con?.base * 2 - 4, null);
    if (conBase !== null) {
      const hitPoints = Math.max(0, conBase * 2);
      foundry.utils.setProperty(actorData, "system.attributes.hp.max", hitPoints);
      foundry.utils.setProperty(actorData, "system.attributes.hp.value", hitPoints);
    }

    const weaponSkillsNotes = buildNpc2WeaponSkillsGmNotes(sourceActor);
    if (weaponSkillsNotes) {
      const existingGmNotes = String(sourceActor?.system?.details?.biography?.gmNotes || "").trim();
      const gmNotes = [existingGmNotes, weaponSkillsNotes].filter(Boolean).join("\n\n");
      foundry.utils.setProperty(actorData, "system.details.biography.gmNotes", gmNotes);
    }
  }

  const biography = getJsonActorBiography(sourceActor);
  if (biography) {
    foundry.utils.setProperty(actorData, "system.details.biography.value", biography);
  }

  if (sourceActor.system?.details?.alignment) {
    foundry.utils.setProperty(actorData, "system.details.alignment", sourceActor.system.details.alignment);
  }
  if (sourceActor.system?.details?.gender) {
    foundry.utils.setProperty(actorData, "system.details.biography.genderPronouns", sourceActor.system.details.gender);
  }

  return actorData;
}

const SFRPG_UNARMED_STRIKE_UUID = "Compendium.sfrpg.equipment.AWo4DU0s18agsFtJ";

async function createSfrpgActorForImport(actorData, warnings) {
  const shouldBypassAutoUnarmed = actorData?.type === "character"
    && game.settings.get("sfrpg", "autoAddUnarmedStrike");

  if (!shouldBypassAutoUnarmed) {
    return Actor.create(actorData);
  }

  const originalAutoAddUnarmed = game.settings.get("sfrpg", "autoAddUnarmedStrike");
  await game.settings.set("sfrpg", "autoAddUnarmedStrike", false);

  try {
    const actor = await Actor.create(actorData);
    const unarmedStrike = await fromUuid(SFRPG_UNARMED_STRIKE_UUID);
    if (unarmedStrike) {
      const source = unarmedStrike.toObject();
      source.system.proficient = true;
      source.flags = foundry.utils.mergeObject(source.flags ?? {}, {
        core: { sourceId: SFRPG_UNARMED_STRIKE_UUID }
      });
      await actor.createEmbeddedDocuments("Item", [source]);
    } else {
      warnings.push("SFRPG auto-add unarmed strike is enabled, but the compendium entry was not found. Imported without an unarmed strike.");
    }

    return actor;
  } finally {
    await game.settings.set("sfrpg", "autoAddUnarmedStrike", originalAutoAddUnarmed);
  }
}

function buildSfrpgActorConversionWarning(sourceActor, targetActorType) {
  if (sourceActor?.type === "starship") {
    return "Imported Alternity starship as SFRPG starship. Crew assignments were not imported.";
  }

  if (!sourceActor?.type || !targetActorType || sourceActor.type === targetActorType) {
    return "";
  }

  if (sourceActor.type === "npc" && targetActorType === "character") {
    return "Imported Alternity NPC as SFRPG character by user option.";
  }

  if (sourceActor.type !== "npc" && targetActorType === "npc2") {
    return "Imported Alternity character as SFRPG npc2 by user option.";
  }

  return `Imported ${sourceActor.type} as ${targetActorType} by user option.`;
}

async function buildSfrpgStarshipEmbeddedItemsFromSourceActor(sourceActor, warnings) {
  const items = [];

  for (const item of sourceActor?.items ?? []) {
    const { targetType, via } = resolveSfrpgStarshipType(item);
    if (!targetType) {
      warnings.push(`Skipped ${item?.name || "unnamed item"}; unsupported starship item type ${item?.type || "(unknown)"}.`);
      continue;
    }

    const converted = convertAlternityStarshipItemToSfrpg(item, targetType);
    if (!converted) {
      warnings.push(`Failed to convert starship item ${item?.name || "(unknown)"}.`);
      continue;
    }

    if (via === "alias") {
      warnings.push(`Mapped Alternity type ${item?.type || "(unknown)"} to SFRPG type ${targetType} for ${item?.name || "unnamed item"}.`);
    } else if (via === "name") {
      warnings.push(`Inferred SFRPG type ${targetType} for ${item?.name || "unnamed item"} (source type: ${item?.type || "(unknown)"}).`);
    }

    items.push(converted);
  }

  return items;
}

function getBaseSfrpgCharacterSkills() {
  return {
    acr: { ability: "dex", hasArmorCheckPenalty: true, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    ath: { ability: "str", hasArmorCheckPenalty: true, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    blu: { ability: "cha", hasArmorCheckPenalty: false, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    com: { ability: "int", hasArmorCheckPenalty: false, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    cul: { ability: "int", hasArmorCheckPenalty: false, isTrainedOnly: true, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    dip: { ability: "cha", hasArmorCheckPenalty: false, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    dis: { ability: "cha", hasArmorCheckPenalty: false, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    eng: { ability: "int", hasArmorCheckPenalty: false, isTrainedOnly: true, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    int: { ability: "cha", hasArmorCheckPenalty: false, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    lsc: { ability: "int", hasArmorCheckPenalty: false, isTrainedOnly: true, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    med: { ability: "int", hasArmorCheckPenalty: false, isTrainedOnly: true, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    mys: { ability: "wis", hasArmorCheckPenalty: false, isTrainedOnly: true, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    per: { ability: "wis", hasArmorCheckPenalty: false, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    phs: { ability: "int", hasArmorCheckPenalty: false, isTrainedOnly: true, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    pil: { ability: "dex", hasArmorCheckPenalty: false, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    pro: { ability: "int", hasArmorCheckPenalty: false, isTrainedOnly: true, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    sen: { ability: "wis", hasArmorCheckPenalty: false, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    sle: { ability: "dex", hasArmorCheckPenalty: true, isTrainedOnly: true, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    ste: { ability: "dex", hasArmorCheckPenalty: true, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    sur: { ability: "wis", hasArmorCheckPenalty: false, isTrainedOnly: false, ranks: 0, enabled: false, misc: 0, notes: "", subname: "", value: 0 },
    pro970: { ranks: 0, ability: "str", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Basic Melee" },
    pro971: { ranks: 0, ability: "str", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Advanced Melee" },
    pro972: { ranks: 0, ability: "dex", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Small Arms" },
    pro973: { ranks: 0, ability: "dex", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Long Arms" },
    pro974: { ranks: 0, ability: "str", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Heavy Weapons" },
    pro975: { ranks: 0, ability: "dex", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Sniper Weapons" },
    pro976: { ranks: 0, ability: "dex", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Grenades" },
    pro977: { ranks: 0, ability: "dex", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Ranged Weapons" },
    pro978: { ranks: 0, ability: "dex", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Spell Weapons" },
    pro990: { ranks: 0, ability: "con", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Stamina" },
    pro991: { ranks: 0, ability: "wis", enabled: true, hasArmorCheckPenalty: false, isTrainedOnly: false, misc: 0, notes: "", value: 0, subname: "Resolve" }
  
  
  };
}

function getBaseNpc2Skills() {
  return getBaseSfrpgCharacterSkills();
}

async function matchSfrpgCompendiumRaceItem(name) {
  const [matched] = await searchCompendiumItems(name, "race", {
    maxResults: 1,
    minimumScore: 60,
    excludePackageNames: ["sfrpg"],
    excludeCollectionPrefixes: ["sfrpg."]
  });
  return matched ?? null;
}

function getSfrpgItemTypeForSourceItem(item) {
  const sourceType = item?.type ?? "equipment";
  if (sourceType === "race") {
    return "race";
  }
  if (sourceType === "profession" || sourceType === "class") {
    return "class";
  }
  if (sourceType === "weapon") {
    return "weapon";
  }
  if (sourceType === "perk" || sourceType === "flaw" || sourceType === "achievement" || sourceType === "feat") {
    return "feat";
  }
  if (sourceType === "spell" || sourceType === "psionic" || sourceType === "fx") {
    return "spell";
  }
  return "equipment";
}

async function matchSfrpgCompendiumItemByName(item) {
  const targetType = getSfrpgItemTypeForSourceItem(item);
  const [matched] = await searchCompendiumItems(item?.name, targetType, {
    maxResults: 1,
    minimumScore: 60,
    excludePackageNames: ["sfrpg"],
    excludeCollectionPrefixes: ["sfrpg."]
  });
  return matched ?? null;
}

function buildSfrpgPlaceholderItemFromSourceItem(item) {
  const targetType = getSfrpgItemTypeForSourceItem(item);
  const sourceSystem = item?.system ?? {};
  const descriptionValue = sourceSystem.description?.value || sourceSystem.description?.gmnotes || "";

  const baseItem = {
    name: item?.name || "Imported Item",
    type: targetType,
    img: item?.img || undefined,
    system: {
      description: {
        value: descriptionValue,
        chat: "",
        short: "",
        unidentified: "",
        gmNotes: ""
      },
      source: sourceSystem.source || "",
      modifiers: cloneJson(sourceSystem.modifiers) ?? []
    },
    flags: {
      [MODULE_ID]: {
        sourceItemType: item?.type,
        importedFromFoundryJson: true,
        placeholder: true
      }
    }
  };

  if (targetType === "weapon") {
    baseItem.system = {
      ...baseItem.system,
      ability: sourceSystem.ability || "str",
      actionTarget: sourceSystem.actionTarget || "kac",
      actionType: sourceSystem.actionType || (sourceSystem.range?.short ? "rwak" : "mwak"),
      attackBonus: asNumber(sourceSystem.attackBonus, 0) ?? 0,
      bulk: String(sourceSystem.bulk ?? sourceSystem.mass ?? "-"),
      capacity: {
        max: asNumber(sourceSystem.capacity?.max, asNumber(sourceSystem.clipSize, 0)) ?? 0,
        value: asNumber(sourceSystem.capacity?.value, asNumber(sourceSystem.clipSize, 0)) ?? 0
      },
      critical: cloneJson(sourceSystem.critical) ?? { effect: "", parts: [] },
      damage: {
        parts: [],
        primaryGroup: null
      },
      equipped: Boolean(sourceSystem.equipped),
      equippable: true,
      level: asNumber(sourceSystem.level, 0) ?? 0,
      price: asNumber(sourceSystem.price, asNumber(sourceSystem.cost, 0)) ?? 0,
      proficient: true,
      properties: {},
      quantity: asNumber(sourceSystem.quantity, 1) ?? 1,
      quantityPerPack: asNumber(sourceSystem.quantityPerPack, 1) ?? 1,
      range: sourceSystem.range?.short ? { value: asNumber(sourceSystem.range.short, 0) ?? 0, units: "ft" } : { units: "touch" },
      save: { type: "", dc: "", descriptor: "negate" },
      skillCheck: { type: "", dc: "", variable: false },
      special: sourceSystem.special || "",
      usage: { per: "", value: asNumber(sourceSystem.usage?.value, 0) ?? 0 },
      uses: { max: "", per: "", value: null },
      weaponCategory: "uncategorized",
      weaponType: sourceSystem.weaponType === "heavyW" ? "heavy" : (sourceSystem.range?.short ? "longA" : "basicM")
    };
  }

  if (targetType === "equipment") {
    baseItem.system = {
      ...baseItem.system,
      bulk: String(sourceSystem.bulk ?? sourceSystem.mass ?? "-"),
      equipped: Boolean(sourceSystem.equipped),
      equippable: true,
      level: asNumber(sourceSystem.level, 0) ?? 0,
      price: asNumber(sourceSystem.price, asNumber(sourceSystem.cost, 0)) ?? 0,
      quantity: asNumber(sourceSystem.quantity, 1) ?? 1,
      quantityPerPack: asNumber(sourceSystem.quantityPerPack, 1) ?? 1,
      container: cloneJson(sourceSystem.container) ?? { contents: [], storage: [], isOpen: true }
    };
  }

  if (targetType === "feat") {
    baseItem.system = {
      ...baseItem.system,
      requirements: "",
      activation: { type: "", cost: 0, condition: "" }
    };
  }

  if (targetType === "spell") {
    baseItem.system = {
      ...baseItem.system,
      level: asNumber(sourceSystem.level, 0) ?? 0,
      range: { units: "text", value: sourceSystem.range?.additional || "" },
      duration: { units: "text", value: sourceSystem.duration?.value || "" },
      save: { type: "", dc: "", descriptor: "" }
    };
  }

  return normalizeEmbeddedItemData(baseItem);
}

function mergeSfrpgCompendiumItemWithSourceItem(compendiumItem, sourceItem) {
  const cloned = normalizeEmbeddedItemData(compendiumItem.toObject());
  cloned.flags = cloned.flags ?? {};
  cloned.flags[MODULE_ID] = {
    sourceItemType: sourceItem?.type,
    importedFromFoundryJson: true,
    compendiumSource: compendiumItem.uuid
  };
  return cloned;
}

async function buildSfrpgEmbeddedItemsFromSourceActor(sourceActor, warnings) {
  const items = [];
  const actorBroadSkills = collectEmbeddedBroadSkills(sourceActor);
  let hasClassLikeItem = false;
  for (const item of sourceActor.items ?? []) {
    if (item.type === "race") {
      const compendiumMatch = await matchSfrpgCompendiumRaceItem(item.name);
      if (compendiumMatch) {
        const cloned = normalizeEmbeddedItemData(compendiumMatch.toObject());
        cloned.flags = cloned.flags ?? {};
        cloned.flags[MODULE_ID] = {
          sourceItemType: item.type,
          importedFromFoundryJson: true,
          compendiumSource: compendiumMatch.uuid
        };
        cloned.flags["sf-alternity"] = cloned.flags["sf-alternity"] ?? {};
        cloned.flags["sf-alternity"].species = {
          abilityRanges: cloneJson(item.system?.abilities) ?? {},
          maxSkillPointsAdjustment: asNumber(item.system?.broadskillpoints, 0) ?? 0
        };
        items.push(cloned);
        warnings.push(`Matched race ${item.name} to SFRPG compendium entry.`);
      } else {
        items.push(buildSfrpgRaceItemFromSourceItem(item));
      }
      continue;
    }

    if (item.type === "profession" || item.type === "class") {
      hasClassLikeItem = true;
      items.push(buildSfrpgClassItemFromSourceItem(item, actorBroadSkills));
      continue;
    }

    const compendiumMatch = await matchSfrpgCompendiumItemByName(item);
    if (compendiumMatch) {
      items.push(mergeSfrpgCompendiumItemWithSourceItem(compendiumMatch, item));
      warnings.push(`Matched ${item.type} ${item.name} to SFRPG compendium entry.`);
      continue;
    }

    items.push(buildSfrpgPlaceholderItemFromSourceItem(item));
    warnings.push(`Created placeholder ${getSfrpgItemTypeForSourceItem(item)} for ${item.name} (${item.type}).`);
  }

  if (!hasClassLikeItem) {
    const synthesizedClass = buildSfrpgClassItemFromProfessionCode(sourceActor, actorBroadSkills);
    if (synthesizedClass) {
      items.push(synthesizedClass);
      warnings.push(`Synthesized class item from profession ${sourceActor.system?.details?.profession?.primary}.`);
    }
  }

  return items;
}

async function applySfrpgJsonSkillData(actor, sourceActor) {
  const isNpc2 = actor.type === "npc2";
  const baseSkills = cloneJson(actor.system?.skills)
    ?? (isNpc2 ? getBaseNpc2Skills() : getBaseSfrpgCharacterSkills());
  const npc2Abilities = isNpc2 ? actor.system?.abilities ?? {} : undefined;
  const convertedSkills = buildSfrpgSkillSetFromAlternitySkills(sourceActor.system?.skills, baseSkills, npc2Abilities);
  await actor.update({ system: { skills: convertedSkills } });
}

async function importAlternityJsonActorToSfrpg(sourceActor, options = {}) {
  const spec = await loadActorConversionSpec();
  const warnings = [];
  const actorData = buildSfrpgActorDataFromSourceActor(sourceActor, spec, options.folderId, options);
  const actorConversionWarning = buildSfrpgActorConversionWarning(sourceActor, actorData.type);
  if (actorConversionWarning) {
    warnings.push(actorConversionWarning);
  }
  const actor = await createSfrpgActorForImport(actorData, warnings);
  if (!actor) {
    throw new Error("Failed to create the SFRPG actor document.");
  }

  const embeddedItems = actor.type === "starship"
    ? await buildSfrpgStarshipEmbeddedItemsFromSourceActor(sourceActor, warnings)
    : await buildSfrpgEmbeddedItemsFromSourceActor(sourceActor, warnings);
  if (embeddedItems.length) {
    await actor.createEmbeddedDocuments("Item", embeddedItems);
  }

  if (actor.type !== "starship") {
    await applySfrpgJsonSkillData(actor, sourceActor);
  }

  await actor.update({ [`flags.${MODULE_ID}.warnings`]: warnings });
  actor.sheet?.render?.(true);
  renderImportSummary(actor, warnings);
  return { actor, warnings };
}

function getFileExtension(fileName) {
  const name = String(fileName ?? "").trim();
  if (!name.includes(".")) {
    return "";
  }

  return name.split(".").pop().toLowerCase();
}

function toByteArray(rawSource) {
  if (rawSource instanceof Uint8Array) {
    return rawSource;
  }

  if (rawSource instanceof ArrayBuffer) {
    return new Uint8Array(rawSource);
  }

  if (ArrayBuffer.isView(rawSource)) {
    return new Uint8Array(rawSource.buffer, rawSource.byteOffset, rawSource.byteLength);
  }

  return null;
}

function decodeLegacyAscii(bytes) {
  return Array.from(bytes ?? [])
    .map((value) => (value >= 32 && value <= 126 ? String.fromCharCode(value) : ""))
    .join("");
}

function readLegacyUint32(bytes, offset) {
  if (!bytes || offset < 0 || offset + 4 > bytes.length) {
    return null;
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return view.getUint32(offset, true);
}

function readLegacyPascalString(bytes, offset, options = {}) {
  const maxLength = asNumber(options.maxLength, 128) ?? 128;
  const length = readLegacyUint32(bytes, offset);
  if (!Number.isFinite(length) || length < 0 || length > maxLength) {
    return null;
  }

  const start = offset + 4;
  const end = start + length;
  if (end > bytes.length) {
    return null;
  }

  const value = decodeLegacyAscii(bytes.slice(start, end));
  if (!value || value.length !== length) {
    return null;
  }

  return {
    value,
    length,
    offset,
    start,
    end,
    nextOffset: end
  };
}

function setProfileItem(profile, name, typeHint, options = {}) {
  const cleanedName = cleanInlineText(name);
  if (!cleanedName) {
    return;
  }

  const normalizedTarget = normalizeName(cleanedName);
  const singletonTypes = new Set(["race", "profession"]);
  const existing = singletonTypes.has(typeHint)
    ? profile.items.findIndex((item) => item.typeHint === typeHint)
    : -1;

  const itemSpec = {
    name: cleanedName,
    typeHint,
    maxMatches: Math.max(1, asNumber(options.maxMatches, 1) ?? 1),
    fallbackData: {
      name: cleanedName,
      type: typeHint,
      system: foundry.utils.deepClone(options.system ?? {})
    }
  };

  if (existing >= 0) {
    profile.items[existing] = itemSpec;
    return;
  }

  const duplicate = profile.items.findIndex((item) => normalizeName(item.name) === normalizedTarget && item.typeHint === typeHint);
  if (duplicate >= 0) {
    profile.items[duplicate] = itemSpec;
    return;
  }

  profile.items.push(itemSpec);
}

function extractTextSection(rawText, heading) {
  const lines = String(rawText ?? "").replace(/\r/g, "").split("\n");
  const normalizedHeading = normalizeName(heading);
  const knownHeadings = new Set(["attacks", "defenses", "skills", "perks", "flaws", "equipment", "notes"]);

  const startIndex = lines.findIndex((line) => normalizeName(line) === normalizedHeading);
  if (startIndex < 0) {
    return "";
  }

  const collected = [];
  for (let index = startIndex + 1; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmed = line.trim();
    const normalizedLine = normalizeName(trimmed);

    if (!trimmed) {
      break;
    }

    if (knownHeadings.has(normalizedLine)) {
      break;
    }

    collected.push(line);
  }

  return collected.join("\n");
}

function canonicalizeOcrWeaponName(name) {
  const cleaned = cleanInlineText(name);
  if (!cleaned) {
    return "";
  }

  const normalized = normalizeName(cleaned);
  const exactAttackAliases = new Map([
    ["unarmed", "Unarmed"],
    ["unarmed brawl", "Unarmed"],
    ["unarmed power", "Unarmed-power"],
    ["combat knife", "Combat knife"],
    ["laser pistol", "Pistol, laser"],
    ["stutter pistol", "Pistol, stutter"],
    ["11mm pistol", "Pistol, 11mm"]
  ]);

  if (exactAttackAliases.has(normalized)) {
    return exactAttackAliases.get(normalized);
  }

  if (normalized.startsWith("unarmed ")) {
    if (normalized.includes("power")) {
      return "Unarmed-power";
    }
    return "Unarmed";
  }

  for (const weaponType of ["pistol", "rifle"]) {
    if (!normalized.endsWith(` ${weaponType}`)) {
      continue;
    }

    const prefixIndex = cleaned.toLowerCase().lastIndexOf(weaponType);
    const prefix = cleaned.slice(0, prefixIndex).trim();
    if (!prefix) {
      continue;
    }

    return `${toDisplayCase(weaponType)}, ${prefix.toLowerCase()}`;
  }

  return toDisplayCase(cleaned);
}

function parseOcrAttackItems(rawSection) {
  const lines = String(rawSection ?? "")
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => cleanInlineText(line))
    .filter(Boolean);

  const items = [];
  for (const line of lines) {
    if (/base situation die/i.test(line)) {
      continue;
    }

    const stripped = cleanInlineText(
      line
        .replace(/\s+\d+\s*\/\s*\d+\s*\/\s*\d+.*$/i, "")
        .replace(/\s+[A-Z]{2}\s*[\/0O].*$/i, "")
    );
    const canonicalName = canonicalizeOcrWeaponName(stripped);
    if (canonicalName) {
      items.push(canonicalName);
    }
  }

  return items;
}

function parseOcrDefenseItems(rawSection) {
  const lines = String(rawSection ?? "")
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => cleanInlineText(line))
    .filter(Boolean);

  const items = [];
  for (const line of lines) {
    const [namePart] = line.split(":");
    const itemName = toDisplayCase(namePart);
    if (!itemName || normalizeName(itemName) === "armor none" || normalizeName(itemName) === "none") {
      continue;
    }
    items.push(itemName);
  }

  return items;
}

function scoreCompendiumEntry(normalizedTarget, normalizedEntry, typeHint, entryType) {
  if (!normalizedTarget || !normalizedEntry) {
    return 0;
  }

  const targetTokens = normalizedTarget.split(" ").filter(Boolean);
  const entryTokens = normalizedEntry.split(" ").filter(Boolean);
  const targetSet = new Set(targetTokens);
  const entrySet = new Set(entryTokens);
  const overlap = [...targetSet].filter((token) => entrySet.has(token));

  let score = 0;
  if (normalizedEntry === normalizedTarget) {
    score += 140;
  }

  const sameTokenSet = targetTokens.length === entryTokens.length && targetTokens.every((token) => entrySet.has(token));
  if (sameTokenSet) {
    score += 120;
  }

  if (normalizedEntry.includes(normalizedTarget) || normalizedTarget.includes(normalizedEntry)) {
    score += 70;
  }

  if (overlap.length) {
    const precision = overlap.length / Math.max(1, entrySet.size);
    const recall = overlap.length / Math.max(1, targetSet.size);
    score += Math.round((precision + recall) * 40);
    score += overlap.length * 12;
  }

  const targetJoined = targetTokens.join("");
  const entryJoined = entryTokens.join("");
  if (targetJoined && entryJoined) {
    if (entryJoined === targetJoined) {
      score += 60;
    } else if (entryJoined.includes(targetJoined) || targetJoined.includes(entryJoined)) {
      score += 25;
    }
  }

  if (typeHint && entryType === typeHint) {
    score += 20;
  }

  return score;
}

function sortNormalizedTokens(value) {
  return String(value ?? "")
    .split(" ")
    .filter(Boolean)
    .sort()
    .join(" ");
}

function levenshteinDistance(left, right) {
  const source = String(left ?? "");
  const target = String(right ?? "");
  if (source === target) {
    return 0;
  }
  if (!source.length) {
    return target.length;
  }
  if (!target.length) {
    return source.length;
  }

  const previous = Array.from({ length: target.length + 1 }, (_value, index) => index);
  for (let sourceIndex = 1; sourceIndex <= source.length; sourceIndex += 1) {
    let diagonal = previous[0];
    previous[0] = sourceIndex;
    for (let targetIndex = 1; targetIndex <= target.length; targetIndex += 1) {
      const temp = previous[targetIndex];
      const cost = source[sourceIndex - 1] === target[targetIndex - 1] ? 0 : 1;
      previous[targetIndex] = Math.min(
        previous[targetIndex] + 1,
        previous[targetIndex - 1] + 1,
        diagonal + cost
      );
      diagonal = temp;
    }
  }

  return previous[target.length];
}

function computeNameConfidence(normalizedTarget, normalizedEntry) {
  if (!normalizedTarget || !normalizedEntry) {
    return 0;
  }

  const candidatePairs = [
    [normalizedTarget, normalizedEntry],
    [sortNormalizedTokens(normalizedTarget), sortNormalizedTokens(normalizedEntry)],
    [normalizedTarget.replace(/\s+/g, ""), normalizedEntry.replace(/\s+/g, "")]
  ];

  let best = 0;
  for (const [left, right] of candidatePairs) {
    if (!left || !right) {
      continue;
    }
    if (left === right) {
      return 1;
    }

    const distance = levenshteinDistance(left, right);
    const similarity = 1 - (distance / Math.max(left.length, right.length, 1));
    best = Math.max(best, similarity);
  }

  return best;
}

function isHighConfidenceMatch(candidate) {
  return (candidate?.confidence ?? 0) >= 0.95;
}

function buildWeaponItemFromPackEntry(entry) {
  const attackType = asNumber(entry?._Type, 1);
  const modeText = String(entry?._Mode ?? "");
  const rangeParts = String(entry?._Range ?? "")
    .split("/")
    .map((part) => part.trim());

  const damage = {
    type: String(entry?._DamageType ?? "LI/O").split("/")[0] || "LI",
    ord: { dice: "", type: "stu" },
    goo: { dice: "", type: "stu" },
    ama: { dice: "", type: "stu" }
  };

  const damageMapping = [
    [entry?.AttackDamage?.AttackDieO, "ord"],
    [entry?.AttackDamage?.AttackDieG, "goo"],
    [entry?.AttackDamage?.AttackDieA, "ama"]
  ];

  for (const [damageEntry, key] of damageMapping) {
    if (!damageEntry) {
      continue;
    }

    const number = asNumber(damageEntry._Number, 0);
    const die = asNumber(damageEntry._Die, 0);
    const baseAdd = asNumber(damageEntry._BaseAdd, 0);
    const damageType = DAMAGE_TYPE_MAP[asNumber(damageEntry._Type, 1)] ?? "stu";

    let diceText = "";
    if (number > 0 && die > 0) {
      diceText = `${number}d${die}`;
    }
    if (baseAdd > 0) {
      diceText = diceText ? `${diceText}+${baseAdd}` : String(baseAdd);
    }

    damage[key] = { dice: diceText, type: damageType };
  }

  return {
    name: entry?._Name || entry?.Name || "Imported Weapon",
    typeHint: "weapon",
    fallbackData: {
      name: entry?._Name || entry?.Name || "Imported Weapon",
      type: "weapon",
      system: {
        equipped: true,
        price: asNumber(entry?._Cost, 0),
        bulk: asNumber(entry?._Mass, 0),
        quantity: 1,
        availability: AVAILABILITY_MAP[asNumber(entry?._Availability, 1)] ?? "com",
        progressLevel: `pl${asNumber(entry?._PL, 0)}`,
        actions: String(entry?._Actions ?? "3"),
        clipSize: String(entry?._ClipSize ?? "0"),
        clipCost: String(entry?._ClipCost ?? "0"),
        hide: String(entry?._Hide ?? "0"),
        accur: String(entry?._Accuracy ?? "0"),
        skill: "",
        weaponType: attackType === 0 ? "meleeW" : attackType === 2 ? "heavyW" : "rangedW",
        actionType: attackType === 0 ? "mwak" : "rwak",
        mode: {
          fire: modeText.includes("F"),
          burst: modeText.includes("B"),
          auto: modeText.includes("A")
        },
        range: {
          short: rangeParts[0] ?? "0",
          medium: rangeParts[1] ?? rangeParts[0] ?? "0",
          long: rangeParts[2] ?? rangeParts[1] ?? rangeParts[0] ?? "0"
        },
        damage,
        description: {
          value: escapeHtml(entry?.Damage || "")
        }
      }
    },
    walterSkillId: asNumber(entry?._SkillID, null)
  };
}

async function loadRawWeaponPackEntries() {
  if (!rawWeaponPackPromise) {
    rawWeaponPackPromise = (async () => {
      const response = await fetch("systems/Alternityd100/module/packs/weaponcore.json");
      if (!response.ok) {
        throw new Error("Unable to load Alternityd100 weapon pack data.");
      }

      const data = await response.json();
      return ensureArray(data?.AttackForms?.AttackForm);
    })();
  }

  return rawWeaponPackPromise;
}

async function searchRawWeaponPackItems(name, options = {}) {
  const normalizedTarget = normalizeName(name);
  if (!normalizedTarget) {
    return [];
  }

  const entries = await loadRawWeaponPackEntries();
  const maxResults = Math.max(1, asNumber(options.maxResults, 1) ?? 1);
  const minimumScore = asNumber(options.minimumScore, maxResults > 1 ? 28 : 40) ?? 40;
  const candidates = [];

  for (const entry of entries) {
    const entryName = entry?._Name || entry?.Name || "";
    const normalizedEntry = normalizeName(entryName);
    if (!normalizedEntry) {
      continue;
    }

    const score = scoreCompendiumEntry(normalizedTarget, normalizedEntry, "weapon", "weapon");
    if (score < minimumScore) {
      continue;
    }

    candidates.push({
      entry,
      score,
      confidence: computeNameConfidence(normalizedTarget, normalizedEntry),
      entryName
    });
  }

  candidates.sort((left, right) => right.score - left.score || right.confidence - left.confidence || left.entryName.localeCompare(right.entryName));
  if (!candidates.length) {
    return [];
  }

  if (isHighConfidenceMatch(candidates[0])) {
    return [buildWeaponItemFromPackEntry(candidates[0].entry)];
  }

  return candidates.slice(0, maxResults).map((candidate) => buildWeaponItemFromPackEntry(candidate.entry));
}

function parseLevelIdentityLine(line) {
  const descriptor = cleanInlineText(String(line ?? "").replace(/^level\s+\d+\b\s*/i, ""));
  if (!descriptor) {
    return null;
  }

  const tokens = descriptor.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) {
    return null;
  }

  return {
    descriptor,
    speciesGuess: toDisplayCase(tokens[0]),
    professionGuess: toDisplayCase(tokens.slice(1).join(" "))
  };
}

function parseTextAbilities(lines = []) {
  const aliasToAbility = new Map();
  for (const [abilityId, aliases] of Object.entries(OCR_ABILITY_LABELS)) {
    for (const alias of aliases) {
      aliasToAbility.set(String(alias).toUpperCase(), abilityId);
    }
  }

  const abilities = {};
  for (const line of lines) {
    const match = String(line ?? "").match(/^([A-Z0-9]{3})\s+([0-9]{1,2})\b/i);
    if (!match) {
      continue;
    }

    const abilityId = aliasToAbility.get(match[1].toUpperCase());
    const score = asNumber(match[2], null);
    if (!abilityId || score === null) {
      continue;
    }

    abilities[abilityId] = score;
  }

  return abilities;
}

function buildSkillAliasList(skillKey, label) {
  const aliases = new Set();
  const cleanedLabel = String(label ?? "").trim();
  const withoutQualifier = cleanedLabel.replace(/\s*\([^)]*\)/g, "").trim();

  for (const value of [cleanedLabel, withoutQualifier, ...(OCR_SKILL_ALIASES[skillKey] ?? [])]) {
    const normalized = normalizeName(value);
    if (normalized) {
      aliases.add(normalized);
    }
  }

  return [...aliases];
}

function buildCharacterSkillCatalog(skills = {}) {
  const byId = new Map();
  const byKey = new Map();
  const byName = new Map();
  const broadSkills = [];

  for (const [skillKey, skillData] of Object.entries(skills ?? {})) {
    const definition = {
      id: asNumber(skillData?.id, null),
      key: skillKey,
      label: skillData?.label || skillKey,
      broadSkill: skillData?.broadSkill || skillKey,
      isBroad: Boolean(skillData?.isBroad),
      ability: skillData?.ability || "",
      aliases: buildSkillAliasList(skillKey, skillData?.label || skillKey),
      specifics: []
    };

    byKey.set(skillKey, definition);
    if (definition.id !== null) {
      byId.set(definition.id, definition);
    }
    for (const alias of definition.aliases) {
      byName.set(alias, definition);
    }
  }

  for (const definition of byKey.values()) {
    if (definition.isBroad) {
      broadSkills.push(definition);
      continue;
    }

    const broadSkill = byKey.get(definition.broadSkill);
    if (broadSkill) {
      broadSkill.specifics.push(definition);
    }
  }

  broadSkills.sort((left, right) => left.label.localeCompare(right.label));
  return { byId, byKey, byName, broadSkills };
}

function findOcrSkillAliasKeyForLabel(label) {
  const normalized = normalizeName(label);
  if (OCR_LABEL_TO_ALTERNITY_KEY[normalized]) {
    return OCR_LABEL_TO_ALTERNITY_KEY[normalized];
  }
  for (const [skillKey, aliases] of Object.entries(OCR_SKILL_ALIASES)) {
    if (normalizeName(skillKey) === normalized) {
      return skillKey;
    }
    for (const alias of aliases ?? []) {
      if (normalizeName(alias) === normalized) {
        return skillKey;
      }
    }
  }
  return null;
}

function resolveSfrpgSkillIdForImportedSkill(skillEntry) {
  const normalizedName = normalizeName(skillEntry?.name);
  const alternityKey = skillEntry?.systemKey
    || OCR_LABEL_TO_ALTERNITY_KEY[normalizedName]
    || findOcrSkillAliasKeyForLabel(skillEntry?.name)
    || normalizedName;
  return ALTERNITY_KEY_TO_SFRPG_SKILL_ID[alternityKey] ?? null;
}

function buildCharacterSkillCatalogFromWalterReferences(skillReferences = []) {
  const byId = new Map();
  const byKey = new Map();
  const byName = new Map();
  const broadSkills = [];

  for (const reference of skillReferences) {
    const label = String(reference?.name ?? "").trim();
    if (!label) {
      continue;
    }

    const skillKey = findOcrSkillAliasKeyForLabel(label)
      || `walter-${asNumber(reference?.id, 0) ?? 0}-${normalizeName(label).replace(/\s+/g, "-") || "skill"}`;
    const definition = {
      id: asNumber(reference?.id, null),
      key: skillKey,
      label,
      broadSkill: skillKey,
      isBroad: Boolean(reference?.isBroad),
      broadId: asNumber(reference?.broadId, null),
      ability: "",
      aliases: buildSkillAliasList(skillKey, label),
      specifics: []
    };

    byKey.set(skillKey, definition);
    if (definition.id !== null) {
      byId.set(definition.id, definition);
    }
    for (const alias of definition.aliases) {
      byName.set(alias, definition);
    }
  }

  for (const definition of byKey.values()) {
    if (definition.isBroad) {
      broadSkills.push(definition);
      continue;
    }

    const broadSkill = Number.isFinite(definition.broadId)
      ? byId.get(definition.broadId)
      : null;
    if (broadSkill) {
      definition.broadSkill = broadSkill.key;
      broadSkill.specifics.push(definition);
    }
  }

  broadSkills.sort((left, right) => left.label.localeCompare(right.label));
  return { byId, byKey, byName, broadSkills };
}

async function loadCharacterSkillCatalog() {
  if (!characterSkillCatalogPromise) {
    characterSkillCatalogPromise = (async () => {
      const walterCatalog = await loadWalterXmlCatalog();
      if (walterCatalog?.skillReferences?.length) {
        return buildCharacterSkillCatalogFromWalterReferences(walterCatalog.skillReferences);
      }

      const actorSkills = game.model?.Actor?.character?.skills
        ?? game.system?.model?.Actor?.character?.skills
        ?? game.actors?.find((actor) => actor.type === "character" && actor.system?.skills)?.system?.skills
        ?? null;

      if (actorSkills) {
        return buildCharacterSkillCatalog(actorSkills);
      }

      const response = await fetch("systems/Alternityd100/template.json");
      if (!response.ok) {
        throw new Error("Unable to load Alternityd100 skill definitions for OCR parsing.");
      }

      const template = await response.json();
      return buildCharacterSkillCatalog(template?.Actor?.templates?.common?.skills ?? {});
    })();
  }

  return characterSkillCatalogPromise;
}

function normalizeSkillSectionText(value) {
  return String(value ?? "")
    .replace(/(\w)-\s*\n\s*(\w)/g, "$1$2")
    .replace(/\r/g, "")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findSkillOccurrences(text, definitions) {
  const haystack = String(text ?? "").toLowerCase();
  const matches = [];

  for (const definition of definitions) {
    for (const alias of definition.aliases ?? []) {
      const pattern = new RegExp(`(^|[^a-z])(${escapeRegExp(alias).replace(/\s+/g, "\\s+")})(?=$|[^a-z])`, "gi");
      for (let match = pattern.exec(haystack); match; match = pattern.exec(haystack)) {
        const prefixLength = match[1]?.length ?? 0;
        matches.push({
          start: match.index + prefixLength,
          end: match.index + prefixLength + match[2].length,
          alias: match[2],
          skill: definition
        });
      }
    }
  }

  matches.sort((left, right) => left.start - right.start || (right.end - right.start) - (left.end - left.start));

  const filtered = [];
  for (const match of matches) {
    const overlapping = filtered.find((candidate) => match.start < candidate.end && match.end > candidate.start);
    if (!overlapping) {
      filtered.push(match);
    }
  }

  return filtered;
}

function extractScoreNear(text, startIndex, span = 20) {
  const snippet = String(text ?? "").slice(startIndex, startIndex + span);
  const match = snippet.match(/[\[(\|\/]?\s*(\d{1,2})\s*[\])]?/);
  return asNumber(match?.[1], null);
}

function recordParsedSkill(profile, definition, ordinary) {
  if (!definition || !Number.isFinite(ordinary)) {
    return;
  }

  const existing = profile.skills.find((skill) => skill.walterId === definition.id);
  if (existing) {
    existing.ordinary = Math.max(asNumber(existing.ordinary, 0) ?? 0, ordinary);
    return;
  }

  profile.skills.push({
    walterId: definition.id,
    systemKey: definition.key,
    name: definition.label,
    ability: definition.ability,
    ordinary,
    good: null,
    amazing: null,
    step: null,
    level: 0,
    boughtLevel: 0,
    isBroad: definition.isBroad,
    isTrained: !definition.isBroad
  });
}

function ensureParsedSkill(profile, entry) {
  const normalizedName = normalizeName(entry?.name);
  const existing = profile.skills.find((skill) => {
    if (entry?.systemKey && skill.systemKey === entry.systemKey) {
      return true;
    }
    return normalizeName(skill.name) === normalizedName;
  });

  if (existing) {
    existing.ordinary = Math.max(asNumber(existing.ordinary, 0) ?? 0, asNumber(entry.ordinary, 0) ?? 0);
    existing.isBroad = Boolean(existing.isBroad || entry.isBroad);
    existing.systemKey = existing.systemKey || entry.systemKey;
    existing.ability = existing.ability || entry.ability;
    return;
  }

  profile.skills.push({
    walterId: null,
    systemKey: entry.systemKey,
    name: entry.name,
    ability: entry.ability || "",
    ordinary: asNumber(entry.ordinary, 0) ?? 0,
    good: null,
    amazing: null,
    step: null,
    level: 0,
    boughtLevel: 0,
    isBroad: Boolean(entry.isBroad),
    isTrained: !entry.isBroad
  });
}

function injectWeaponPairFallbackSkills(profile, normalizedSkills) {
  const patterns = [
    {
      regex: /modern\s*\[(\d{1,2})\][^;]*?pistol\s*\[(\d{1,2})\]/i,
      broad: { systemKey: "moderra", name: "Modern Ranged Weapons", ability: "dex" },
      specific: { systemKey: "pisto", name: "Pistol", ability: "dex" }
    },
    {
      regex: /modern\s*\[(\d{1,2})\][^;]*?rifle\s*\[(\d{1,2})\]/i,
      broad: { systemKey: "moderra", name: "Modern Ranged Weapons", ability: "dex" },
      specific: { systemKey: "rifle", name: "Rifle", ability: "dex" }
    },
    {
      regex: /modern\s*\[(\d{1,2})\][^;]*?smg\s*\[(\d{1,2})\]/i,
      broad: { systemKey: "moderra", name: "Modern Ranged Weapons", ability: "dex" },
      specific: { systemKey: "smg", name: "SMG", ability: "dex" }
    },
    {
      regex: /unarmed\s+attack\s*\[(\d{1,2})\][^;]*?brawl\s*\[(\d{1,2})\]/i,
      broad: { systemKey: "unarmat", name: "Unarmed Attack", ability: "str" },
      specific: { systemKey: "brawl", name: "Brawl", ability: "str" }
    }
  ];

  for (const pattern of patterns) {
    const match = String(normalizedSkills ?? "").match(pattern.regex);
    if (!match) {
      continue;
    }

    const broadScore = asNumber(match[1], null);
    const specificScore = asNumber(match[2], null);
    if (broadScore !== null) {
      ensureParsedSkill(profile, {
        ...pattern.broad,
        ordinary: broadScore,
        isBroad: true
      });
    }
    if (specificScore !== null) {
      ensureParsedSkill(profile, {
        ...pattern.specific,
        ordinary: specificScore,
        isBroad: false
      });
    }
  }
}

async function refineTextSkills(profile, warnings) {
  if (!isCharacterLikeActorType(profile.actorType)) {
    return;
  }

  const rawSkillSection = profile.sourceHints?.skillsText || "";
  const normalizedSkills = normalizeSkillSectionText(rawSkillSection);
  if (!normalizedSkills) {
    return;
  }

  const catalog = await loadCharacterSkillCatalog();
  const broadOccurrences = findSkillOccurrences(normalizedSkills, catalog.broadSkills);
  if (!broadOccurrences.length) {
    warnings.push("Could not identify OCR skills from the skills section.");
    return;
  }

  profile.skills = [];

  for (let index = 0; index < broadOccurrences.length; index += 1) {
    const broadOccurrence = broadOccurrences[index];
    const nextBroadStart = broadOccurrences[index + 1]?.start ?? normalizedSkills.length;
    const broadSegment = normalizedSkills.slice(broadOccurrence.start, nextBroadStart);
    const broadTail = normalizedSkills.slice(broadOccurrence.end, nextBroadStart);
    const broadScore = extractScoreNear(normalizedSkills, broadOccurrence.end);

    recordParsedSkill(profile, broadOccurrence.skill, broadScore);

    const specificOccurrences = findSkillOccurrences(broadTail, broadOccurrence.skill.specifics ?? []);
    for (let specificIndex = 0; specificIndex < specificOccurrences.length; specificIndex += 1) {
      const specificOccurrence = specificOccurrences[specificIndex];
      const relativeEnd = specificOccurrence.end;
      const specificScore = extractScoreNear(broadTail, relativeEnd);
      recordParsedSkill(profile, specificOccurrence.skill, specificScore);
    }

    if (!Number.isFinite(broadScore) && !specificOccurrences.length) {
      warnings.push(`Found OCR skill segment for ${broadOccurrence.skill.label}, but no rank score was detected.`);
    }
  }

  injectWeaponPairFallbackSkills(profile, normalizedSkills);

  profile.skills.sort((left, right) => (left.walterId ?? 0) - (right.walterId ?? 0));
  warnings.push(`Identified ${profile.skills.length} OCR skill entr${profile.skills.length === 1 ? "y" : "ies"} from the skills section.`);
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

function parseStepDie(value) {
  const normalized = String(value ?? "").replace(/\s+/g, "").trim();
  return STEP_DIE_VALUES.has(normalized) ? STEP_DIE_VALUES.get(normalized) : null;
}

function cleanDocumentData(documentData) {
  const cloned = foundry.utils.deepClone(documentData);
  delete cloned._id;
  delete cloned.id;
  delete cloned.folder;
  delete cloned.sort;
  delete cloned.ownership;
  delete cloned.permission;
  delete cloned.pack;
  delete cloned.effects;
  return cloned;
}

function normalizeEmbeddedItemData(itemData) {
  const cloned = cleanDocumentData(itemData);
  if (cloned.system && Object.hasOwn(cloned.system, "bulk") && typeof cloned.system.bulk !== "string") {
    cloned.system.bulk = cloned.system.bulk === null || cloned.system.bulk === undefined || cloned.system.bulk === ""
      ? "-"
      : String(cloned.system.bulk);
  }
  return cloned;
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

async function buildImportedBroadskillsAchievement(profile) {
  if (!isCharacterLikeActorType(profile.actorType)) {
    return null;
  }

  // The synthetic Alternity broadskills helper uses the "achievement" item type,
  // which is not a valid SFRPG item document type.
  if (game.system?.id === "sfrpg") {
    return null;
  }

  const catalog = await loadCharacterSkillCatalog();
  const broadSkills = {};

  for (const skillEntry of profile.skills ?? []) {
    const definition = Number.isFinite(skillEntry.walterId)
      ? catalog.byId.get(skillEntry.walterId)
      : catalog.byName.get(normalizeName(skillEntry.name));
    const broadSkillKey = definition?.isBroad
      ? definition.key
      : definition?.broadSkill;

    if (broadSkillKey) {
      broadSkills[broadSkillKey] = true;
    }
  }

  if (!Object.keys(broadSkills).length) {
    return null;
  }

  return normalizeEmbeddedItemData({
    name: "Imported Broadskills",
    type: "achievement",
    system: {
      broadskillpoints: 0,
      skill: "",
      broadSkills
    },
    flags: {
      [MODULE_ID]: {
        importType: "achievement"
      }
    }
  });
}

function numberDifference(importedValue, actualValue) {
  if (!Number.isFinite(importedValue) || !Number.isFinite(actualValue)) {
    return 0;
  }

  return importedValue - actualValue;
}

function makeModifier({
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
    type: MODIFIER_TYPE.untyped,
    modifierType: MODIFIER_TYPE.constant,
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

function pushModifier(actor, modifierData) {
  const modifiers = foundry.utils.deepClone(actor.system.modifiers ?? []);
  modifiers.push(modifierData);
  return actor.update({ "system.modifiers": modifiers });
}

function buildBiography(profile) {
  const lines = [];
  if (profile.summary) {
    lines.push(`<p>${escapeHtml(profile.summary)}</p>`);
  }

  if (profile.rawText && isCharacterLikeActorType(profile.actorType) && profile.sourceFormat !== "xml") {
    lines.push("<h3>Imported OCR Source</h3>");
    lines.push(`<pre>${escapeHtml(profile.rawText)}</pre>`);
  }

  if (profile.notes?.length) {
    lines.push("<h3>Imported Notes</h3>");
    lines.push("<ul>");
    for (const note of profile.notes) {
      lines.push(`<li>${escapeHtml(note)}</li>`);
    }
    lines.push("</ul>");
  }

  if (profile.sourceNotes?.length) {
    lines.push("<h3>Imported Source Notes</h3>");
    lines.push("<ul>");
    for (const note of profile.sourceNotes) {
      lines.push(`<li>${escapeHtml(note)}</li>`);
    }
    lines.push("</ul>");
  }

  if (profile.rawText && profile.actorType === "starship") {
    lines.push("<h3>Imported Source</h3>");
    lines.push(`<pre>${escapeHtml(profile.rawText)}</pre>`);
  }

  return lines.join("\n");
}

function getSkillLookup(actor) {
  const byWalterId = new Map();
  const byName = new Map();

  for (const [skillId, skill] of Object.entries(actor.system.skills ?? {})) {
    if (Number.isFinite(skill.id)) {
      byWalterId.set(skill.id, skillId);
    }
    byName.set(normalizeName(skill.label || skillId), skillId);
  }

  return { byWalterId, byName };
}

function findSkillId(actor, skillEntry, lookup) {
  if (game.system?.id === "sfrpg") {
    const mappedSfrpgSkillId = resolveSfrpgSkillIdForImportedSkill(skillEntry);
    if (mappedSfrpgSkillId && actor.system?.skills?.[mappedSfrpgSkillId]) {
      return mappedSfrpgSkillId;
    }
  }

  if (Number.isFinite(skillEntry.walterId) && lookup.byWalterId.has(skillEntry.walterId)) {
    return lookup.byWalterId.get(skillEntry.walterId);
  }

  const normalizedName = normalizeName(skillEntry.name);
  return lookup.byName.get(normalizedName) ?? null;
}

function mapSfrpgAbilityToImportedAbilityKey(abilityKey) {
  if (abilityKey === "wis") {
    return "wil";
  }
  if (abilityKey === "cha") {
    return "per";
  }
  return abilityKey;
}

function getImportedAbilityScoreForSkill(profile, skillEntry, actorSkillAbilityKey) {
  const mappedAbilityKey = mapSfrpgAbilityToImportedAbilityKey(actorSkillAbilityKey);
  const mappedScore = asNumber(profile.system?.abilities?.[mappedAbilityKey], null);
  if (mappedScore !== null) {
    return mappedScore;
  }

  const sourceAbilityKey = skillEntry?.ability;
  return asNumber(profile.system?.abilities?.[sourceAbilityKey], null);
}

function getWeaponProfessionSkillId(skillEntry) {
  const systemKey = normalizeName(skillEntry?.systemKey);
  if (["pisto", "smg", "moderra"].includes(systemKey)) {
    return "pro972";
  }
  if (["rifle"].includes(systemKey)) {
    return "pro973";
  }
  if (["direcfi", "indirfi", "heavywe"].includes(systemKey)) {
    return "pro974";
  }
  if (["blade", "bludg", "unarmat", "brawl", "powerma", "throw", "meleewe"].includes(systemKey)) {
    return "pro970";
  }
  if (["powerwe"].includes(systemKey)) {
    return "pro971";
  }
  if (["snipewe"].includes(systemKey)) {
    return "pro975";
  }
  if (["grena"].includes(systemKey)) {
    return "pro976";
  }
  if (["bow", "cross", "flint", "sling", "primira"].includes(systemKey)) {
    return "pro977";
  }

  const normalizedName = normalizeName(skillEntry?.name);

  if (["pistol", "smg"].includes(normalizedName)) {
    return "pro972";
  }
  if (["rifle"].includes(normalizedName)) {
    return "pro973";
  }
  if (["direct fire", "indirect fire", "heavy weapons"].includes(normalizedName)) {
    return "pro974";
  }
  if (["blade", "bludgeon", "unarmed attack", "brawl", "power martial arts", "throw", "melee weapons"].includes(normalizedName)) {
    return "pro970";
  }
  if (["powered weapon"].includes(normalizedName)) {
    return "pro971";
  }
  if (["sniper weapons"].includes(normalizedName)) {
    return "pro975";
  }
  if (["grenades"].includes(normalizedName)) {
    return "pro976";
  }
  if (["bow", "crossbow", "flintlock", "sling", "ranged weapons", "ranged weapons prim"].includes(normalizedName)) {
    return "pro977";
  }
  if (["ranged weapons mod", "modern"].includes(normalizedName)) {
    return "pro972";
  }

  return null;
}

function getWeaponProfessionAbilityKey(skillId) {
  if (["pro970", "pro971", "pro974"].includes(skillId)) {
    return "str";
  }
  if (["pro972", "pro973", "pro975", "pro976", "pro977", "pro978"].includes(skillId)) {
    return "dex";
  }
  return null;
}

function guessEquipmentType(name) {
  const normalized = normalizeName(name);
  if (normalized.includes("computer")) return "computer";
  if (normalized.includes("medic") || normalized.includes("trauma") || normalized.includes("medkit")) return "medical";
  if (normalized.includes("clothing") || normalized.includes("fatigue") || normalized.includes("uniform")) return "clothing";
  if (normalized.includes("sensor")) return "sensor";
  if (normalized.includes("radio") || normalized.includes("transceiver") || normalized.includes("comm")) return "communication";
  return "equipment";
}

function setIfFinite(target, path, value) {
  if (Number.isFinite(value)) {
    foundry.utils.setProperty(target, path, value);
  }
}

function buildCharacterAbilityUpdates(profile) {
  const updates = {};

  for (const [abilityId, score] of Object.entries(profile.system?.abilities ?? {})) {
    if (!Number.isFinite(score)) {
      continue;
    }

    updates[`system.abilities.${abilityId}.base`] = score;
  }

  return updates;
}

function buildNpc2AbilityUpdates(profile) {
  const updates = {};

  for (const [abilityId, score] of Object.entries(profile.system?.abilities ?? {})) {
    const converted = convertNpc2AbilityBaseScore(score);
    if (!Number.isFinite(converted)) {
      continue;
    }

    updates[`system.abilities.${abilityId}.base`] = converted;
  }

  return updates;
}

function buildNpc2WeaponSkillsText(profile) {
  return String(profile.sourceHints?.skillsText ?? "").trim();
}

function buildImportedSourceTextGmNotes(profile) {
  if (!profile.rawText) {
    return "";
  }

  return [
    "Imported Source Text:",
    profile.rawText
  ].join("\n\n");
}

function parseWalterDamageNode(attackDamageNode) {
  if (!attackDamageNode) {
    return null;
  }

  const result = {
    type: "LI",
    ord: { dice: "", type: "stu" },
    goo: { dice: "", type: "stu" },
    ama: { dice: "", type: "stu" }
  };

  const mapping = [
    ["AttackDieO", "ord"],
    ["AttackDieG", "goo"],
    ["AttackDieA", "ama"]
  ];

  for (const [tagName, key] of mapping) {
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
    }

    result[key] = {
      dice: diceText,
      type: damageType
    };
  }

  return result;
}

function buildWalterWeaponItem(node) {
  const walterSkillId = asNumber(node.getAttribute("SkillID"), null);
  const attackType = asNumber(node.getAttribute("Type"), 1);
  const modeText = String(node.getAttribute("Mode") ?? "");
  const rangeParts = String(node.getAttribute("Range") ?? "")
    .split("/")
    .map((part) => part.trim());
  const attackDamageNode = node.querySelector("AttackDamage");
  const damage = parseWalterDamageNode(attackDamageNode);

  const item = {
    name: node.getAttribute("Name") || getText(node, "Name") || "Imported Weapon",
    typeHint: "weapon",
    fallbackData: {
      name: node.getAttribute("Name") || getText(node, "Name") || "Imported Weapon",
      type: "weapon",
      flags: {
        [MODULE_ID]: {
          walterSkillId
        }
      },
      system: {
        equipped: true,
        price: asNumber(node.getAttribute("Cost"), 0),
        bulk: asNumber(node.getAttribute("Mass"), 0),
        quantity: 1,
        availability: AVAILABILITY_MAP[asNumber(node.getAttribute("Availability"), 1)] ?? "com",
        progressLevel: `pl${asNumber(node.getAttribute("PL"), 0)}`,
        actions: String(node.getAttribute("Actions") ?? "3"),
        clipSize: String(node.getAttribute("ClipSize") ?? "0"),
        clipCost: String(node.getAttribute("ClipCost") ?? "0"),
        hide: String(node.getAttribute("Hide") ?? "0"),
        accur: String(node.getAttribute("Accuracy") ?? "0"),
        skill: "",
        weaponType: attackType === 0 ? "meleeW" : attackType === 2 ? "heavyW" : "rangedW",
        actionType: attackType === 0 ? "mwak" : "rwak",
        mode: {
          fire: modeText.includes("F"),
          burst: modeText.includes("B"),
          auto: modeText.includes("A")
        },
        range: {
          short: rangeParts[0] ?? "0",
          medium: rangeParts[1] ?? rangeParts[0] ?? "0",
          long: rangeParts[2] ?? rangeParts[1] ?? rangeParts[0] ?? "0"
        },
        damage: damage ?? {
          type: "LI",
          ord: { dice: "", type: "stu" },
          goo: { dice: "", type: "stu" },
          ama: { dice: "", type: "stu" }
        },
        description: {
          value: escapeHtml(getText(node, "Damage"))
        }
      }
    },
    walterSkillId
  };

  return item;
}

function buildWalterArmorItem(node) {
  const walterSkillId = asNumber(node.getAttribute("SkillID"), null);
  return {
    name: node.getAttribute("Name") || "Imported Armor",
    typeHint: "equipment",
    fallbackData: {
      name: node.getAttribute("Name") || "Imported Armor",
      type: "equipment",
      flags: {
        [MODULE_ID]: {
          walterSkillId
        }
      },
      system: {
        equipped: true,
        quantity: 1,
        price: asNumber(node.getAttribute("Cost"), 0),
        bulk: asNumber(node.getAttribute("Mass"), 0),
        availability: AVAILABILITY_MAP[asNumber(node.getAttribute("Availability"), 1)] ?? "com",
        progressLevel: `pl${asNumber(node.getAttribute("PL"), 0)}`,
        armor: {
          LI: String(node.getAttribute("LI") ?? "0"),
          HI: String(node.getAttribute("HI") ?? "0"),
          EN: String(node.getAttribute("En") ?? "0"),
          cp: asNumber(node.getAttribute("AP"), 0),
          speedAdjust: 0,
          type: ""
        },
        description: {
          value: escapeHtml(`Toughness ${node.getAttribute("Toughness") ?? ""}`)
        }
      }
    },
    walterSkillId
  };
}

function buildWalterSpeciesItem(node) {
  const name = getText(node, "Name") || "Imported Species";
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

  return {
    name,
    typeHint: "race",
    fallbackData: {
      name,
      type: "race",
      system: {
        broadSkills: {},
        abilities,
        description: {
          value: escapeHtml(`${name} imported from module XML.`)
        }
      }
    }
  };
}

function buildWalterEquipmentItem(node) {
  const name = node.getAttribute("Name") || "Imported Equipment";
  const typeHint = guessEquipmentType(name);

  return {
    name,
    typeHint,
    fallbackData: {
      name,
      type: typeHint,
      system: {
        quantity: asNumber(node.getAttribute("Number"), 1),
        price: asNumber(node.getAttribute("ExtCost"), asNumber(node.getAttribute("Cost"), 0)),
        bulk: asNumber(node.getAttribute("ExtMass"), asNumber(node.getAttribute("Mass"), 0)),
        availability: normalizeName(node.getAttribute("Availability") || "com").slice(0, 3) || "com",
        progressLevel: `pl${asNumber(node.getAttribute("PL"), 0)}`,
        description: {
          value: escapeHtml(`${node.getAttribute("Category") || "Equipment"} imported from module XML.`)
        }
      }
    }
  };
}

function formatWalterQualitySuffix(value) {
  const quality = asNumber(value, null);
  if (quality === 1) {
    return "(O)";
  }
  if (quality === 2) {
    return "(G)";
  }
  if (quality === 3) {
    return "(A)";
  }
  return "";
}

function buildWalterAugmentationItem(node) {
  const baseName = node.getAttribute("Name") || "Imported Augmentation";
  const qualitySuffix = formatWalterQualitySuffix(node.getAttribute("Quality"));
  const name = qualitySuffix ? `${baseName} ${qualitySuffix}` : baseName;

  return {
    name,
    typeHint: "augmentation",
    fallbackData: {
      name,
      type: "augmentation",
      system: {
        quantity: 1,
        price: asNumber(node.getAttribute("Cost"), 0),
        bulk: asNumber(node.getAttribute("Mass"), 0),
        progressLevel: `pl${asNumber(node.getAttribute("PL"), 0)}`,
        description: {
          value: escapeHtml(`${name} imported from module XML.`)
        }
      }
    }
  };
}

function buildWalterCyberwareNoteItems(document, profile) {
  const aliasMap = new Map([
    ["nanocomputer", "Nanocomputer"],
    ["eye replacement", "Cyberoptics"],
    ["cf skinweave", "CF Skinweave"]
  ]);

  for (const noteNode of document.querySelectorAll("Cyberware > Notes > Note")) {
    const noteText = cleanInlineText(getText(noteNode));
    if (!noteText) {
      continue;
    }

    const normalizedNote = normalizeName(noteText);
    const qualitySuffix = (noteText.match(/\(([OGA])\)/i)?.[1] || "").toUpperCase();

    for (const [needle, canonicalName] of aliasMap.entries()) {
      if (!normalizedNote.includes(needle)) {
        continue;
      }

      const itemName = qualitySuffix ? `${canonicalName} (${qualitySuffix})` : canonicalName;
      setProfileItem(profile, itemName, "augmentation");
      break;
    }
  }
}

function parseVariableCostItem(rawName, typeHint, cost = null) {
  const cleanedName = cleanInlineText(rawName);
  if (!cleanedName) {
    return null;
  }

  const property = typeHint === "perk" ? "xpcost" : "bonussp";
  const allowList = typeHint === "perk" ? VARIABLE_COST_PERKS : VARIABLE_COST_FLAWS;
  const trailingCost = asNumber(cleanedName.match(/\s+(\d+)$/)?.[1], null);
  const baseName = cleanInlineText(cleanedName.replace(/\s+\d+$/, ""));
  const normalizedBaseName = normalizeName(baseName || cleanedName);
  const normalizedName = normalizeName(cleanedName);
  const resolvedCost = Number.isFinite(cost) && cost > 0 ? cost : trailingCost;
  const shouldStripTrailingCost = Number.isFinite(trailingCost) && ((Number.isFinite(cost) && cost > 0 && trailingCost === cost) || allowList.has(normalizedBaseName));

  const itemData = {
    name: shouldStripTrailingCost ? baseName : cleanedName
  };

  if (Number.isFinite(resolvedCost) && resolvedCost > 0) {
    itemData[property] = resolvedCost;
  }

  if (!shouldStripTrailingCost && !Number.isFinite(itemData[property]) && !allowList.has(normalizedName)) {
    return itemData;
  }

  return itemData;
}

function parseWalterPerk(node) {
  return parseVariableCostItem(getText(node), "perk", asNumber(node.getAttribute("Cost"), 0));
}

function parseWalterFlaw(node) {
  return parseVariableCostItem(getText(node), "flaw", asNumber(node.getAttribute("Cost"), 0));
}

async function fetchWalterXmlDocument(fileName) {
  const response = await fetch(`modules/${MODULE_ID}/xml/${encodeURIComponent(fileName)}`);
  if (!response.ok) {
    throw new Error(`Unable to load XML catalog ${fileName}.`);
  }

  const rawText = await response.text();
  const document = new DOMParser().parseFromString(rawText, "text/xml");
  if (document.querySelector("parsererror")) {
    throw new Error(`Unable to parse XML catalog ${fileName}.`);
  }

  return document;
}

async function fetchWalterXmlText(fileName) {
  const response = await fetch(`modules/${MODULE_ID}/xml/${encodeURIComponent(fileName)}`);
  if (!response.ok) {
    throw new Error(`Unable to load XML catalog ${fileName}.`);
  }

  return response.text();
}

function parseWalterSkillReferenceDocument(document) {
  const sourceLabel = document.documentElement?.getAttribute?.("Name") || "";
  const psiType = asNumber(document.documentElement?.getAttribute?.("PsiType"), 0) ?? 0;

  return Array.from(document.querySelectorAll("Skills > Skill")).map((node) => ({
    id: asNumber(node.getAttribute("ID"), null),
    broadId: asNumber(node.getAttribute("BroadID"), null),
    name: node.getAttribute("Name") || "",
    source: node.getAttribute("Source") || sourceLabel,
    psiType,
    isBroad: asNumber(node.getAttribute("Type"), 1) === 0
  })).filter((entry) => entry.name);
}

function parseWalterSkillReferenceText(rawText) {
  const sourceLabel = rawText.match(/<Skills\b[^>]*\bName="([^"]*)"/i)?.[1] ?? "";
  const psiType = asNumber(rawText.match(/<Skills\b[^>]*\bPsiType="([^"]*)"/i)?.[1], 0) ?? 0;
  const skillPattern = /<Skill\b([^>]*)\/?>(?:<\/Skill>)?/gi;
  const attributePattern = /(\w+)="([^"]*)"/g;
  const entries = [];

  for (let skillMatch = skillPattern.exec(rawText); skillMatch; skillMatch = skillPattern.exec(rawText)) {
    const attributes = {};
    for (let attributeMatch = attributePattern.exec(skillMatch[1]); attributeMatch; attributeMatch = attributePattern.exec(skillMatch[1])) {
      attributes[attributeMatch[1]] = attributeMatch[2];
    }

    const name = attributes.Name || "";
    if (!name) {
      continue;
    }

    entries.push({
      id: asNumber(attributes.ID, null),
      broadId: asNumber(attributes.BroadID, null),
      name,
      source: attributes.Source || sourceLabel,
      psiType,
      isBroad: asNumber(attributes.Type, 1) === 0
    });
  }

  return entries;
}

async function loadWalterSkillReferencesFromFile(fileName) {
  const rawText = await fetchWalterXmlText(fileName);
  const document = new DOMParser().parseFromString(rawText, "text/xml");
  if (!document.querySelector("parsererror")) {
    return parseWalterSkillReferenceDocument(document);
  }

  const fallbackEntries = parseWalterSkillReferenceText(rawText);
  if (fallbackEntries.length) {
    console.warn(`[${MODULE_ID}] Falling back to raw-text skill XML parsing for ${fileName}.`, {
      build: IMPORTER_BUILD_STAMP,
      recoveredSkills: fallbackEntries.length
    });
    return fallbackEntries;
  }

  throw new Error(`Unable to parse XML catalog ${fileName}.`);
}

async function loadWalterXmlCatalog() {
  if (!walterXmlCatalogPromise) {
    walterXmlCatalogPromise = (async () => {
      const skillReferenceGroups = await Promise.all(WALTER_XML_CATALOG_FILES.skills.map((fileName) => loadWalterSkillReferencesFromFile(fileName)));
      const itemDocuments = await Promise.all(WALTER_XML_CATALOG_FILES.items.map((fileName) => fetchWalterXmlDocument(fileName)));

      const skillReferences = skillReferenceGroups.flat();
      const items = [];

      for (const document of itemDocuments) {
        const rootName = document.documentElement?.nodeName;
        if (rootName === "SpeciesList") {
          items.push(...Array.from(document.querySelectorAll("SpeciesList > Species")).map((node) => buildWalterSpeciesItem(node)));
          continue;
        }

        if (rootName === "AttackForms") {
          items.push(...Array.from(document.querySelectorAll("AttackForms > AttackForm")).map((node) => buildWalterWeaponItem(node)));
          continue;
        }

        if (rootName === "ArmorList") {
          items.push(...Array.from(document.querySelectorAll("ArmorList > ArmorItem")).map((node) => buildWalterArmorItem(node)));
          continue;
        }

        if (rootName === "Equipment") {
          items.push(...Array.from(document.querySelectorAll("EquipmentList > EquipmentItem")).map((node) => buildWalterEquipmentItem(node)));
          continue;
        }

        if (rootName === "CyberwareList") {
          items.push(...Array.from(document.querySelectorAll("CyberwareList > CyberItem")).map((node) => buildWalterAugmentationItem(node)));
        }
      }

      const skillById = new Map();
      const skillByName = new Map();
      for (const entry of skillReferences) {
        if (Number.isFinite(entry.id)) {
          skillById.set(entry.id, entry);
        }
        skillByName.set(normalizeName(entry.name), entry);
      }

      return {
        items,
        skillReferences,
        skillById,
        skillByName
      };
    })();
  }

  return walterXmlCatalogPromise;
}

async function searchWalterXmlCatalogItems(name, typeHint, options = {}) {
  const normalizedTarget = normalizeName(name);
  if (!normalizedTarget) {
    return [];
  }

  const catalog = await loadWalterXmlCatalog();
  const maxResults = Math.max(1, asNumber(options.maxResults, 1) ?? 1);
  const minimumScore = asNumber(options.minimumScore, maxResults > 1 ? 28 : 40) ?? 40;
  const candidates = [];

  for (const itemSpec of catalog.items) {
    if (typeHint && itemSpec.typeHint && itemSpec.typeHint !== typeHint) {
      continue;
    }

    const normalizedEntry = normalizeName(itemSpec.name);
    const score = scoreCompendiumEntry(normalizedTarget, normalizedEntry, typeHint, itemSpec.typeHint);
    if (score < minimumScore) {
      continue;
    }

    candidates.push({
      itemSpec,
      score,
      confidence: computeNameConfidence(normalizedTarget, normalizedEntry),
      entryName: itemSpec.name
    });
  }

  candidates.sort((left, right) => right.score - left.score || right.confidence - left.confidence || left.entryName.localeCompare(right.entryName));
  return candidates.slice(0, maxResults).map((candidate) => candidate.itemSpec);
}

function findHeadingElement(document, headingText) {
  const normalizedHeading = normalizeName(headingText);
  return Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6"))
    .find((element) => normalizeName(element.textContent) === normalizedHeading) ?? null;
}

function collectTablesAfterHeading(headingElement) {
  const tables = [];
  let current = headingElement?.nextElementSibling ?? null;

  while (current) {
    if (/^H[1-6]$/.test(current.tagName)) {
      break;
    }
    if (current.tagName === "TABLE") {
      tables.push(current);
    }
    current = current.nextElementSibling;
  }

  return tables;
}

function extractHeadingList(document, headingText) {
  const headingElement = findHeadingElement(document, headingText);
  if (!headingElement) {
    return [];
  }

  const values = [];
  for (let node = headingElement.nextSibling; node; node = node.nextSibling) {
    if (node.nodeType === Node.ELEMENT_NODE && /^H[1-6]$/.test(node.nodeName)) {
      break;
    }

    if (node.nodeType === Node.TEXT_NODE) {
      const cleaned = cleanInlineText(node.textContent);
      if (cleaned) {
        values.push(...cleaned.split(/\s{2,}|\n|\r|;/).map((value) => cleanInlineText(value)).filter(Boolean));
      }
      continue;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.nodeName === "BR") {
        continue;
      }

      const text = cleanInlineText(node.textContent);
      if (text) {
        values.push(...text.split(/\s{2,}|\n|\r|;/).map((value) => cleanInlineText(value)).filter(Boolean));
      }
    }
  }

  return [...new Set(values)];
}

function parseWalterHtmlSkillRows(table) {
  const skills = [];

  for (const row of table?.querySelectorAll?.("tr") ?? []) {
    const firstCell = row.cells?.[0];
    if (!firstCell) {
      continue;
    }

    const firstCellText = cleanInlineText(firstCell.textContent);
    if (!firstCellText) {
      continue;
    }

    if (row.querySelector("th") && /skills$/i.test(firstCellText)) {
      continue;
    }

    const cells = Array.from(row.cells).map((cell) => cleanInlineText(cell.textContent));
    const isBroad = firstCell.colSpan > 1;
    const ordinary = asNumber(cells[isBroad ? 2 : 3], null);
    const good = asNumber(cells[isBroad ? 4 : 5], null);
    const amazing = asNumber(cells[isBroad ? 6 : 7], null);
    const rank = asNumber(cells[1], isBroad ? 0 : null) ?? 0;
    const dieText = cells[isBroad ? 9 : 10] || "";

    if (!Number.isFinite(ordinary)) {
      continue;
    }

    skills.push({
      name: firstCellText,
      ordinary,
      good,
      amazing,
      step: parseStepDie(dieText),
      level: rank,
      boughtLevel: rank,
      isBroad,
      isTrained: isBroad ? false : rank > 0
    });
  }

  return skills;
}

function parseWalterHtml(rawHtml, options = {}) {
  const document = new DOMParser().parseFromString(rawHtml, "text/html");
  const metadataTable = document.querySelector("body > table") || document.querySelector("table");
  if (!metadataTable) {
    throw new Error("The supplied HTML did not contain a Walter character sheet table.");
  }

  const metadata = new Map();
  for (const row of metadataTable.querySelectorAll("tr")) {
    const cells = Array.from(row.querySelectorAll("th, td"));
    for (let index = 0; index < cells.length; index += 2) {
      const label = normalizeName(cells[index]?.textContent);
      const value = cleanInlineText(cells[index + 1]?.textContent);
      if (label) {
        metadata.set(label, value);
      }
    }
  }

  const profile = {
    sourceFormat: "html",
    actorType: "character",
    name: metadata.get("hero s name") || "Imported Hero",
    summary: `${metadata.get("career") || metadata.get("profession") || "Character"} imported from Walter HTML`,
    rawText: rawHtml,
    warnings: [],
    notes: [],
    items: [],
    skills: [],
    comparisons: {
      actionCheck: {},
      durability: {},
      movement: {}
    },
    system: {
      abilities: {},
      details: {
        species: metadata.get("species") || "",
        career: metadata.get("career") || "",
        gender: metadata.get("gender") || "",
        setting: metadata.get("setting") || "",
        gm: metadata.get("gamemaster") || ""
      }
    }
  };

  if (options.actorType) {
    profile.actorType = options.actorType;
  }

  const professionName = metadata.get("profession") || "";
  if (profile.system.details.species) {
    setProfileItem(profile, profile.system.details.species, "race");
  }
  if (professionName) {
    setProfileItem(profile, professionName, "profession");
  }

  const roleTraits = cleanInlineText(metadata.get("attributes") || "");
  if (roleTraits) {
    profile.notes.push(`Walter traits: ${roleTraits}`);
  }

  const abilityRows = Array.from(document.querySelectorAll("tr"));
  const abilityMap = {
    strength: "str",
    dexterity: "dex",
    constitution: "con",
    intelligence: "int",
    will: "wil",
    personality: "per"
  };
  for (const row of abilityRows) {
    const cells = Array.from(row.querySelectorAll("td")).map((cell) => cleanInlineText(cell.textContent));
    const abilityId = abilityMap[normalizeName(cells[0])];
    const score = asNumber(cells[1], null);
    if (abilityId && Number.isFinite(score)) {
      profile.system.abilities[abilityId] = score;
    }
  }

  const actionHeading = findHeadingElement(document, "ACTION CHECK SCORE");
  const actionTable = collectTablesAfterHeading(actionHeading)[0];
  const actionValues = Array.from(actionTable?.querySelectorAll?.("tr:nth-child(2) td") ?? []).map((cell) => cleanInlineText(cell.textContent));
  if (actionValues.length >= 4) {
    profile.comparisons.actionCheck = {
      marginal: asNumber(actionValues[0].replace(/\+$/, ""), null),
      ordinary: asNumber(actionValues[1], null),
      good: asNumber(actionValues[2], null),
      amazing: asNumber(actionValues[3], null)
    };
  }

  const actionText = cleanInlineText(actionHeading?.parentElement?.textContent || document.body?.textContent || "");
  const dieMatch = actionText.match(/DIE\s*([+-]?d\d+)/i);
  const aprMatch = actionText.match(/Actions Per Round\s*(\d+)/i);
  profile.comparisons.actionCheck.step = parseStepDie(dieMatch?.[1] || "");
  profile.comparisons.actionCheck.actions = asNumber(aprMatch?.[1], null);

  const movementHeading = findHeadingElement(document, "COMBAT MOVEMENT RATES");
  const movementTable = collectTablesAfterHeading(movementHeading)[0];
  const movementText = cleanInlineText(movementTable?.textContent || "");
  profile.comparisons.movement = {
    sprint: asNumber(movementText.match(/Sprint\s*(\d+)/i)?.[1], null),
    run: asNumber(movementText.match(/Run\s*(\d+)/i)?.[1], null),
    walk: asNumber(movementText.match(/Walk\s*(\d+)/i)?.[1], null),
    easyswim: asNumber(movementText.match(/Easy Swim\s*(\d+)/i)?.[1], null),
    swim: asNumber(movementText.match(/Swim\s*(\d+)/i)?.[1], null)
  };

  const durabilityHeading = findHeadingElement(document, "DURABILITY");
  const durabilityTable = collectTablesAfterHeading(durabilityHeading)[0];
  const durabilityText = cleanInlineText(durabilityTable?.textContent || "");
  profile.comparisons.durability = {
    stu: asNumber(durabilityText.match(/Stun\s*(\d+)/i)?.[1], null),
    fat: asNumber(durabilityText.match(/Fatigue\s*(\d+)/i)?.[1], null),
    wou: asNumber(durabilityText.match(/Wound\s*(\d+)/i)?.[1], null),
    mor: asNumber(durabilityText.match(/Mortal\s*(\d+)/i)?.[1], null)
  };

  for (const perkName of extractHeadingList(document, "PERKS")) {
    const perkData = parseVariableCostItem(perkName, "perk");
    if (!perkData?.name) {
      continue;
    }
    setProfileItem(profile, perkData.name, "perk", {
      system: Number.isFinite(perkData.xpcost) ? { xpcost: perkData.xpcost } : {}
    });
  }
  for (const flawName of extractHeadingList(document, "FLAWS")) {
    const flawData = parseVariableCostItem(flawName, "flaw");
    if (!flawData?.name) {
      continue;
    }
    setProfileItem(profile, flawData.name, "flaw", {
      system: Number.isFinite(flawData.bonussp) ? { bonussp: flawData.bonussp } : {}
    });
  }

  const attackHeading = findHeadingElement(document, "ATTACK FORMS");
  const attackTable = collectTablesAfterHeading(attackHeading)[0];
  for (const row of attackTable?.querySelectorAll?.("tr") ?? []) {
    const cells = Array.from(row.querySelectorAll("td")).map((cell) => cleanInlineText(cell.textContent));
    if (cells.length < 6) {
      continue;
    }

    const name = cells[0];
    if (!name || normalizeName(name) === "unarmed") {
      continue;
    }

    profile.items.push({
      name,
      typeHint: "weapon",
      maxMatches: 3,
      fallbackData: {
        name,
        type: "weapon",
        system: {
          description: {
            value: escapeHtml(`Score ${cells[1]} | ${cells[3]} | Range ${cells[4]} | Damage ${cells[5]}`)
          }
        }
      }
    });
  }

  const skillHeading = findHeadingElement(document, "SKILLS");
  const skillTables = collectTablesAfterHeading(skillHeading);
  const detailedSkillTable = skillTables.find((table) => /rank/i.test(table.textContent) && /die/i.test(table.textContent));
  if (detailedSkillTable) {
    profile.skills = parseWalterHtmlSkillRows(detailedSkillTable);
    profile.warnings.push(`Parsed ${profile.skills.length} skills from Walter HTML.`);
  }

  return profile;
}

function scoreLegacyAbilityCandidate(values, offset, totalLength) {
  let score = offset / Math.max(totalLength, 1);
  const uniqueCount = new Set(values).size;
  score += uniqueCount / 10;
  if (values.some((value) => value >= 12)) {
    score += 1;
  }
  if (values.every((value) => value >= 4 && value <= 16)) {
    score += 1;
  }
  return score;
}

function findLegacyAbilityBlock(bytes) {
  const candidates = [];
  for (let offset = 0; offset <= bytes.length - 24; offset += 4) {
    const values = Array.from({ length: 6 }, (_value, index) => readLegacyUint32(bytes, offset + (index * 4)));
    if (!values.every((value) => Number.isFinite(value) && value >= 4 && value <= 16)) {
      continue;
    }

    candidates.push({
      offset,
      values,
      score: scoreLegacyAbilityCandidate(values, offset, bytes.length)
    });
  }

  candidates.sort((left, right) => right.score - left.score || right.offset - left.offset);
  return candidates[0] ?? null;
}

function findLegacyActionCheck(bytes, anchorOffset = 0) {
  let best = null;
  const start = Math.max(0, anchorOffset - 256);
  const end = Math.min(bytes.length - 16, anchorOffset + 256);

  for (let offset = start; offset <= end; offset += 4) {
    const marginal = readLegacyUint32(bytes, offset);
    const ordinary = readLegacyUint32(bytes, offset + 4);
    const good = readLegacyUint32(bytes, offset + 8);
    const amazing = readLegacyUint32(bytes, offset + 12);
    if (![marginal, ordinary, good, amazing].every((value) => Number.isFinite(value))) {
      continue;
    }
    if (ordinary < 5 || ordinary > 20 || good < 1 || good > ordinary || amazing < 1 || amazing > good) {
      continue;
    }
    if (marginal !== ordinary + 1) {
      continue;
    }

    const score = 10 - Math.abs(offset - anchorOffset) / 32;
    if (!best || score > best.score) {
      best = { offset, marginal, ordinary, good, amazing, score };
    }
  }

  return best;
}

function findLegacyDurability(bytes, anchorOffset = 0) {
  let best = null;
  const start = Math.max(0, anchorOffset - 256);
  const end = Math.min(bytes.length - 16, anchorOffset + 256);

  for (let offset = start; offset <= end; offset += 4) {
    const values = [
      readLegacyUint32(bytes, offset),
      readLegacyUint32(bytes, offset + 4),
      readLegacyUint32(bytes, offset + 8),
      readLegacyUint32(bytes, offset + 12)
    ];
    if (!values.every((value) => Number.isFinite(value) && value >= 1 && value <= 20)) {
      continue;
    }

    const [first, second, third, fourth] = values;
    const patterns = [
      { stu: first, fat: second, wou: third, mor: fourth },
      { stu: first, wou: second, fat: third, mor: fourth }
    ].filter((pattern) => pattern.stu === pattern.wou && pattern.mor <= pattern.wou && pattern.fat <= pattern.stu);

    if (!patterns.length) {
      continue;
    }

    const score = 10 - Math.abs(offset - anchorOffset) / 32;
    if (!best || score > best.score) {
      best = { offset, ...patterns[0], score };
    }
  }

  return best;
}

async function parseWalterLegacyBinary(rawBytes, options = {}) {
  const bytes = toByteArray(rawBytes);
  if (!bytes?.length) {
    throw new Error("The supplied Walter AHL/AHF file was empty.");
  }

  const catalog = await loadWalterXmlCatalog();
  let offset = 16;
  const headerStrings = [];
  for (let index = 0; index < 5; index += 1) {
    const parsed = readLegacyPascalString(bytes, offset, { maxLength: 80 });
    if (!parsed) {
      break;
    }
    headerStrings.push(parsed.value);
    offset = parsed.nextOffset;
  }

  const [name, playerName, careerName, settingName, gmName] = headerStrings;
  const profile = {
    sourceFormat: "legacy",
    actorType: "character",
    name: name || options.sourceFileName || "Imported Hero",
    summary: `${careerName || "Character"} imported from Walter AHL/AHF`,
    rawText: `[Binary Walter source: ${options.sourceFileName || "legacy file"}]`,
    warnings: ["Walter AHL/AHF imports are best-effort. Review species, profession, equipment, and derived values after import."],
    notes: playerName ? [`Player: ${playerName}`] : [],
    items: [],
    skills: [],
    comparisons: {
      actionCheck: {},
      durability: {},
      movement: {}
    },
    system: {
      abilities: {},
      details: {
        career: careerName || "",
        setting: settingName || "",
        gm: gmName || ""
      }
    }
  };

  if (careerName) {
    setProfileItem(profile, careerName, "profession");
  }

  const abilityBlock = findLegacyAbilityBlock(bytes);
  if (abilityBlock) {
    const [str, dex, con, int, wil, per] = abilityBlock.values;
    profile.system.abilities = { str, dex, con, int, wil, per };

    const actionCheck = findLegacyActionCheck(bytes, abilityBlock.offset);
    if (actionCheck) {
      profile.comparisons.actionCheck = {
        marginal: actionCheck.marginal,
        ordinary: actionCheck.ordinary,
        good: actionCheck.good,
        amazing: actionCheck.amazing
      };
    }

    const durability = findLegacyDurability(bytes, abilityBlock.offset);
    if (durability) {
      profile.comparisons.durability = {
        stu: durability.stu,
        fat: durability.fat,
        wou: durability.wou,
        mor: durability.mor
      };
    }
  } else {
    profile.warnings.push("Could not locate the legacy ability block in the Walter AHL/AHF file.");
  }

  const parsedSkills = new Map();
  for (let stringOffset = 0; stringOffset <= bytes.length - 8; stringOffset += 1) {
    const parsed = readLegacyPascalString(bytes, stringOffset, { maxLength: 48 });
    if (!parsed) {
      continue;
    }

    const normalizedSkillName = normalizeName(parsed.value);
    const reference = catalog.skillByName.get(normalizedSkillName);
    if (!reference) {
      continue;
    }

    const walterId = readLegacyUint32(bytes, stringOffset - 8);
    const rank = readLegacyUint32(bytes, stringOffset - 4);
    if (!Number.isFinite(rank) || rank > 20) {
      continue;
    }

    const existing = parsedSkills.get(normalizedSkillName);
    if (existing && existing.level >= rank) {
      continue;
    }

    parsedSkills.set(normalizedSkillName, {
      walterId: Number.isFinite(walterId) ? walterId : reference.id,
      name: reference.name,
      ordinary: null,
      good: null,
      amazing: null,
      step: null,
      level: rank,
      boughtLevel: rank,
      isBroad: Boolean(reference.isBroad),
      isTrained: Boolean(rank)
    });
  }

  profile.skills = [...parsedSkills.values()].sort((left, right) => (left.walterId ?? 0) - (right.walterId ?? 0));
  if (profile.skills.length) {
    profile.warnings.push(`Parsed ${profile.skills.length} skills from the Walter AHL/AHF binary.`);
  } else {
    profile.warnings.push("Could not identify any skill blocks in the Walter AHL/AHF file.");
  }

  return profile;
}

function parseWalterXml(rawText, options = {}) {
  const document = new DOMParser().parseFromString(rawText, "text/xml");
  if (document.querySelector("parsererror")) {
    throw new Error("The supplied XML could not be parsed.");
  }

  const hero = document.querySelector("Hero");
  if (!hero) {
    throw new Error("No Hero node was found in the XML input.");
  }

  const heroAttributes = document.querySelector("HeroAttributes");

  const profile = {
    sourceFormat: "xml",
    actorType: "character",
    name: hero.getAttribute("HeroName") || "Imported Hero",
    summary: `${hero.getAttribute("Career") || "Character"} imported from WAlter XML`,
    rawText,
    warnings: [],
    notes: Array.from(document.querySelectorAll("SpecialNotes > Note")).map((node) => getText(node)).filter(Boolean),
    sourceNotes: Array.from(document.querySelectorAll(":scope > Notes > Note")).map((node) => getText(node)).filter(Boolean),
    items: [],
    skills: [],
    comparisons: {
      actionCheck: {},
      durability: {},
      movement: {}
    },
    system: {
      abilities: {},
      details: {
        species: getText(document.querySelector("Species Name")) || getText(document.querySelector("Species")),
        player: hero.getAttribute("PlayerName") || "",
        career: hero.getAttribute("Career") || "",
        gender: getText(document.querySelector("Gender")) || "",
        setting: hero.getAttribute("Setting") || "",
        gm: hero.getAttribute("GameMaster") || "",
        socAttributes: {
          Motivation: heroAttributes?.getAttribute("Motivation") || "",
          Moral: heroAttributes?.getAttribute("MoralAttitude") || "",
          Trait1: heroAttributes?.getAttribute("Trait1") || "",
          Trait2: heroAttributes?.getAttribute("Trait2") || ""
        }
      }
    }
  };

  if (options.actorType) {
    profile.actorType = options.actorType;
  }

  for (const abilityId of ["STR", "DEX", "CON", "INT", "WIL", "PER"]) {
    const abilityNode = document.querySelector(`Abilities > ${abilityId}`);
    if (!abilityNode) {
      continue;
    }

    const score = asNumber(abilityNode.getAttribute("Score"), null);
    if (score !== null) {
      profile.system.abilities[abilityId.toLowerCase()] = score;
    }
  }

  const actionCheck = document.querySelector("ActionCheck");
  if (actionCheck) {
    profile.comparisons.actionCheck = {
      ordinary: asNumber(actionCheck.getAttribute("Ordinary"), null),
      marginal: asNumber(actionCheck.getAttribute("Marginal"), null),
      good: asNumber(actionCheck.getAttribute("Good"), null),
      amazing: asNumber(actionCheck.getAttribute("Amazing"), null),
      step: parseStepDie(actionCheck.getAttribute("Die")),
      actions: asNumber(actionCheck.getAttribute("Actions"), null)
    };
  }

  const movement = document.querySelector("Movement");
  if (movement) {
    profile.comparisons.movement = {
      sprint: asNumber(movement.getAttribute("Sprint"), null),
      run: asNumber(movement.getAttribute("Run"), null),
      walk: asNumber(movement.getAttribute("Walk"), null),
      easyswim: asNumber(movement.getAttribute("EasySwim"), null),
      swim: asNumber(movement.getAttribute("Swim"), null)
    };
  }

  const durability = document.querySelector("Durability");
  if (durability) {
    profile.comparisons.durability = {
      stu: asNumber(getText(durability, "Stun"), null),
      wou: asNumber(getText(durability, "Wound"), null),
      mor: asNumber(getText(durability, "Mortal"), null),
      fat: asNumber(getText(durability, "Fatigue"), null)
    };
  }

  const professionName = getText(document.querySelector("Profession"));
  if (professionName) {
    profile.items.push({
      name: professionName,
      typeHint: "profession",
      fallbackData: {
        name: professionName,
        type: "profession",
        system: {
          description: {
            value: escapeHtml(`${professionName} imported from WAlter.`)
          }
        }
      }
    });
  }

  const speciesName = profile.system.details.species;
  if (speciesName) {
    profile.items.push({
      name: speciesName,
      typeHint: "race",
      fallbackData: {
        name: speciesName,
        type: "race",
        system: {
          description: {
            value: escapeHtml(`${speciesName} imported from WAlter.`)
          }
        }
      }
    });
  }

  for (const perkNode of document.querySelectorAll("Perks > Perk")) {
    const perkData = parseWalterPerk(perkNode);
    if (!perkData?.name) continue;
    profile.items.push({
      name: perkData.name,
      typeHint: "perk",
      fallbackData: {
        name: perkData.name,
        type: "perk",
        system: {
          xpcost: perkData.xpcost,
          description: {
            value: escapeHtml(`${perkData.name} imported from WAlter.`)
          }
        }
      }
    });
  }

  for (const flawNode of document.querySelectorAll("Flaws > Flaw")) {
    const flawData = parseWalterFlaw(flawNode);
    if (!flawData?.name) continue;
    profile.items.push({
      name: flawData.name,
      typeHint: "flaw",
      fallbackData: {
        name: flawData.name,
        type: "flaw",
        system: {
          bonussp: flawData.bonussp,
          description: {
            value: escapeHtml(`${flawData.name} imported from WAlter.`)
          }
        }
      }
    });
  }

  for (const weaponNode of document.querySelectorAll("AttackForms > AttackForm")) {
    const name = weaponNode.getAttribute("Name") || getText(weaponNode, "Name");
    if (!name || normalizeName(name) === "unarmed") {
      continue;
    }
    profile.items.push(buildWalterWeaponItem(weaponNode));
  }

  for (const armorNode of document.querySelectorAll("Armor > ArmorItem")) {
    profile.items.push(buildWalterArmorItem(armorNode));
  }

  for (const equipmentNode of document.querySelectorAll("EquipmentItem")) {
    const name = equipmentNode.getAttribute("Name") || "Imported Equipment";
    profile.items.push({
      name,
      typeHint: guessEquipmentType(name),
      fallbackData: {
        name,
        type: guessEquipmentType(name),
        system: {
          quantity: asNumber(equipmentNode.getAttribute("Number"), 1),
          price: asNumber(equipmentNode.getAttribute("ExtCost"), asNumber(equipmentNode.getAttribute("Cost"), 0)),
          bulk: asNumber(equipmentNode.getAttribute("Mass"), 0),
          availability: normalizeName(equipmentNode.getAttribute("Availability") || "com").slice(0, 3) || "com",
          progressLevel: `pl${asNumber(equipmentNode.getAttribute("PL"), 0)}`,
          description: {
            value: escapeHtml(`${equipmentNode.getAttribute("Category") || "Equipment"} (${equipmentNode.getAttribute("Source") || "unknown source"})`)
          }
        }
      }
    });
  }

  buildWalterCyberwareNoteItems(document, profile);

  for (const skillNode of document.querySelectorAll("Skills > Skill")) {
    const name = skillNode.getAttribute("Name") || "";
    if (!name) {
      continue;
    }

    const scoreNode = skillNode.querySelector("Score");
    profile.skills.push({
      walterId: asNumber(skillNode.getAttribute("ID"), null),
      name,
      ordinary: asNumber(scoreNode?.getAttribute("Ordinary"), null),
      good: asNumber(scoreNode?.getAttribute("Good"), null),
      amazing: asNumber(scoreNode?.getAttribute("Amazing"), null),
      step: parseStepDie(getText(skillNode, "Die")),
      level: asNumber(skillNode.getAttribute("Level"), 0),
      boughtLevel: asNumber(skillNode.getAttribute("BoughtLevel"), 0),
      isBroad: Boolean(skillNode.querySelector("Broad")),
      isTrained: Boolean(skillNode.querySelector("Trained"))
    });
  }

  return profile;
}

function htmlToText(rawHtml) {
  const document = new DOMParser().parseFromString(rawHtml, "text/html");
  const lines = [];
  for (const row of document.querySelectorAll("tr")) {
    const cells = Array.from(row.querySelectorAll("th, td"))
      .map((cell) => cell.textContent.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    if (cells.length) {
      lines.push(cells.join(": "));
    }
  }

  if (!lines.length) {
    lines.push(document.body?.textContent?.replace(/\r/g, "") ?? rawHtml);
  }

  return lines.join("\n");
}

function parseCharacterText(rawText, sourceFormat = "text", options = {}) {
  const normalized = rawText.replace(/\r/g, "");
  const lines = normalized.split("\n").map((line) => line.trim()).filter(Boolean);
  const joined = lines.join("\n");
  const levelLine = lines.find((line) => /^Level\s+\d+\b/i.test(line));
  const levelIdentity = parseLevelIdentityLine(levelLine);
  const skillSectionText = extractTextSection(normalized, "Skills");
  const attackSectionText = extractTextSection(normalized, "Attacks");
  const defenseSectionText = extractTextSection(normalized, "Defenses");

  console.warn("[alternityd100-importer] parseCharacterText", {
    build: IMPORTER_BUILD_STAMP,
    sourceFormat,
    nameLine: lines[0] ?? "",
    attackSectionText,
    defenseSectionText
  });

  const profile = {
    sourceFormat,
    actorType: "character",
    name: toDisplayCase(lines[0]) || "Imported Character",
    summary: "Best-effort import from text or HTML",
    rawText,
    warnings: ["This source was imported with best-effort text parsing. Review the actor after import."],
    notes: [],
    items: [],
    skills: [],
    comparisons: {
      actionCheck: {},
      durability: {},
      movement: {}
    },
    system: {
      abilities: {},
      details: {}
    },
    sourceHints: {
      levelDescriptor: levelIdentity?.descriptor || "",
      skillsText: skillSectionText,
      attacksText: attackSectionText,
      defensesText: defenseSectionText
    }
  };

  if (options.actorType) {
    profile.actorType = options.actorType;
  }

  const parsedAbilities = parseTextAbilities(lines);
  for (const [abilityId, score] of Object.entries(parsedAbilities)) {
    if (Number.isFinite(score)) {
      profile.system.abilities[abilityId] = score;
    }
  }

  const professionMatch = joined.match(/\bProfession\b[^\n:]*[:\s]+([^\n]+)/i) || joined.match(/\bCareer\b[^\n:]*[:\s]+([^\n]+)/i);
  if (professionMatch?.[1]) {
    profile.system.details.career = toDisplayCase(professionMatch[1]);
  } else if (levelIdentity?.professionGuess) {
    profile.system.details.career = levelIdentity.professionGuess;
  }

  const speciesMatch = joined.match(/\bSpecies\b[^\n:]*[:\s]+([^\n]+)/i);
  if (speciesMatch?.[1]) {
    profile.system.details.species = toDisplayCase(speciesMatch[1]);
  } else if (levelIdentity?.speciesGuess) {
    profile.system.details.species = levelIdentity.speciesGuess;
  }

  const genderMatch = joined.match(/\bGender\b[^\n:]*[:\s]+([^\n]+)/i);
  if (genderMatch?.[1]) {
    profile.system.details.gender = toDisplayCase(genderMatch[1]);
  }

  const actionCheckMatch = joined.match(/Action\s*Check[^\n]*?(\d+)\s*[\/,-]\s*(\d+)\s*[\/,-]\s*(\d+)/i);
  if (actionCheckMatch) {
    profile.comparisons.actionCheck.ordinary = asNumber(actionCheckMatch[1], null);
    profile.comparisons.actionCheck.good = asNumber(actionCheckMatch[2], null);
    profile.comparisons.actionCheck.amazing = asNumber(actionCheckMatch[3], null);
  }

  const movementMatch = joined.match(/Movement[^\n]*?(?:Sprint\s*([0-9]+))?.*?(?:Run\s*([0-9]+))?.*?(?:Walk\s*([0-9]+))?/is);
  if (movementMatch) {
    profile.comparisons.movement.sprint = asNumber(movementMatch[1], null);
    profile.comparisons.movement.run = asNumber(movementMatch[2], null);
    profile.comparisons.movement.walk = asNumber(movementMatch[3], null);
  }

  const durabilityMatch = joined.match(/Durability[^\n]*?(?:Stun\s*([0-9]+)).*?(?:Wound\s*([0-9]+)).*?(?:Mortal\s*([0-9]+))/is);
  if (durabilityMatch) {
    profile.comparisons.durability.stu = asNumber(durabilityMatch[1], null);
    profile.comparisons.durability.wou = asNumber(durabilityMatch[2], null);
    profile.comparisons.durability.mor = asNumber(durabilityMatch[3], null);
  }

  if (profile.system.details.species) {
    setProfileItem(profile, profile.system.details.species, "race");
  }

  if (profile.system.details.career) {
    setProfileItem(profile, profile.system.details.career, "profession");
  }

  for (const perkName of extractTextSection(normalized, "Perks").split(/\n|;/).map((value) => cleanInlineText(value)).filter(Boolean)) {
    const perkData = parseVariableCostItem(perkName, "perk");
    if (!perkData?.name) {
      continue;
    }
    setProfileItem(profile, perkData.name, "perk", {
      system: Number.isFinite(perkData.xpcost) ? { xpcost: perkData.xpcost } : {}
    });
  }

  for (const flawName of extractTextSection(normalized, "Flaws").split(/\n|;/).map((value) => cleanInlineText(value)).filter(Boolean)) {
    const flawData = parseVariableCostItem(flawName, "flaw");
    if (!flawData?.name) {
      continue;
    }
    setProfileItem(profile, flawData.name, "flaw", {
      system: Number.isFinite(flawData.bonussp) ? { bonussp: flawData.bonussp } : {}
    });
  }

  const parsedAttackItems = parseOcrAttackItems(attackSectionText);
  console.warn("[alternityd100-importer] parsed OCR attacks", {
    build: IMPORTER_BUILD_STAMP,
    parsedAttackItems
  });
  if (parsedAttackItems.length) {
    profile.warnings.push(`Identified OCR attack items: ${parsedAttackItems.join(", ")}.`);
  }

  for (const weaponName of parsedAttackItems) {
    setProfileItem(profile, weaponName, "weapon", { maxMatches: 3 });
  }

  for (const defenseName of parseOcrDefenseItems(defenseSectionText)) {
    setProfileItem(profile, defenseName, "equipment", { maxMatches: 3 });
  }

  return profile;
}

function parseStarshipText(rawText) {
  const normalized = rawText.replace(/\r/g, "");
  const lines = normalized.split("\n").map((line) => line.trim()).filter(Boolean);
  const joined = lines.join("\n");

  const profile = {
    sourceFormat: "text",
    actorType: "starship",
    name: lines[0] || "Imported Starship",
    summary: "Best-effort starship import from OCR or raw text",
    rawText,
    warnings: ["Starship imports from text are best-effort. Review the frame and component values after import."],
    notes: [],
    items: [],
    skills: [],
    comparisons: {
      actionCheck: {},
      durability: {},
      movement: {}
    },
    system: {
      details: {
        role: /escort|warship|military/i.test(joined) ? "military" : "civilian"
      },
      starship: {}
    }
  };

  const compartments = asNumber(joined.match(/Compartments:\s*([0-9]+)/i)?.[1], null);
  const maneuverability = asNumber(joined.match(/Maneuv(?:e|a)r\s*rating:\s*([+-]?[0-9]+)/i)?.[1], null);
  const durability = asNumber(joined.match(/Durability:\s*([0-9]+)/i)?.[1], null);
  const berthing = asNumber(joined.match(/Berthing:\s*([0-9]+)/i)?.[1], null);
  const acceleration = asNumber(joined.match(/Acc:\s*([0-9]+)/i)?.[1], null);
  const drive = joined.match(/Drive:\s*([^\n]+)/i)?.[1]?.trim() ?? "";
  const power = joined.match(/Power:\s*([^\n]+)/i)?.[1]?.trim() ?? "";
  const engine = joined.match(/Engines?:\s*([^\n]+)/i)?.[1]?.trim() ?? "";
  const computer = joined.match(/Computer:\s*([^\n]+)/i)?.[1]?.trim() ?? "";
  const armor = joined.match(/Armor:\s*([^\n]+)/i)?.[1]?.trim() ?? "";
  const defenses = joined.match(/Defenses?:\s*([^\n]+)/i)?.[1]?.trim() ?? "";

  profile.items.push({
    name: `${profile.name} Frame`,
    typeHint: "starshipFrame",
    fallbackData: {
      name: `${profile.name} Frame`,
      type: "starshipFrame",
      system: {
        numCompartments: compartments ?? 2,
        durability: durability ?? 0,
        maneuverability: maneuverability ?? 0,
        mvr: maneuverability ?? 0,
        crew: {
          minimum: 1,
          maximum: berthing ?? 6
        },
        attributes: {
          stu: { base: durability ?? 0, value: durability ?? 0 },
          wou: { base: durability ?? 0, value: durability ?? 0 },
          mor: { base: Math.ceil((durability ?? 0) / 2), value: Math.ceil((durability ?? 0) / 2) },
          cri: { base: Math.max(1, Math.ceil((durability ?? 0) / 5)), value: Math.max(1, Math.ceil((durability ?? 0) / 5)), max: Math.max(1, Math.ceil((durability ?? 0) / 5)) }
        },
        description: {
          value: escapeHtml(`Drive: ${drive || "unknown"}`)
        }
      }
    }
  });

  if (armor) {
    profile.items.push({
      name: armor,
      typeHint: "starshipArmor",
      fallbackData: {
        name: armor,
        type: "starshipArmor"
      }
    });
  }

  if (computer) {
    profile.items.push({
      name: computer,
      typeHint: "starshipComputer",
      fallbackData: {
        name: computer,
        type: "starshipComputer"
      }
    });
  }

  if (engine) {
    profile.items.push({
      name: engine,
      typeHint: "starshipEngine",
      fallbackData: {
        name: engine,
        type: "starshipEngine",
        system: {
          isFTL: Boolean(drive),
          ftlRange: drive || "",
          speed: acceleration ?? 0
        }
      }
    });
  }

  if (power) {
    profile.items.push({
      name: power,
      typeHint: "starshipPowerCore",
      fallbackData: {
        name: power,
        type: "starshipPowerCore"
      }
    });
  }

  for (const defenseName of String(defenses).split(/,|;/).map((part) => part.trim()).filter(Boolean)) {
    profile.items.push({
      name: defenseName,
      typeHint: "starshipDefence",
      fallbackData: {
        name: defenseName,
        type: "starshipDefence"
      }
    });
  }

  const armamentText = joined.match(/Armament:\s*([^\n]+)/i)?.[1] ?? "";
  const weaponExpressions = ensureArray(armamentText.split(/,|;/)).map((part) => part.trim()).filter(Boolean);
  for (const expression of weaponExpressions) {
    const quantity = asNumber(expression.match(/^(\d+)/)?.[1], 1) ?? 1;
    const weaponName = expression.replace(/^(\d+)\s+/, "").trim();
    for (let index = 0; index < quantity; index += 1) {
      profile.items.push({
        name: weaponName,
        typeHint: weaponName.includes("missile") || weaponName.includes("rack") ? "starshipWeapon" : "starshipWeapon",
        fallbackData: {
          name: quantity > 1 ? `${weaponName} ${index + 1}` : weaponName,
          type: "starshipWeapon"
        }
      });
    }
  }

  const systemSectionIndex = lines.findIndex((line) => /^Systems/i.test(line));
  if (systemSectionIndex >= 0) {
    for (const line of lines.slice(systemSectionIndex + 1)) {
      if (/^The\s/i.test(line) || /^Comp'?t/i.test(line)) {
        break;
      }
      const name = line.replace(/\([^)]*\)/g, "").replace(/\s+[0-9]+\/[0-9]+\/[0-9]+$/, "").trim();
      if (!name) {
        continue;
      }
      let typeHint = "starshipOtherSystem";
      if (/radar|detector/i.test(name)) typeHint = "starshipSensor";
      else if (/transceiver|comm/i.test(name)) typeHint = "starshipCommunications";
      else if (/crew quarters|sick bay|reentry capsule|airlock|autocargo/i.test(name)) typeHint = "starshipCrewQuarter";
      else if (/launch rack|cannon|beam|turret/i.test(name)) typeHint = "starshipWeapon";
      else if (/reactor|power/i.test(name)) typeHint = "starshipPowerCore";
      else if (/engine|stardrive/i.test(name)) typeHint = "starshipEngine";
      else if (/jammer|chaff|inducer|shield/i.test(name)) typeHint = "starshipDefence";

      profile.items.push({
        name,
        typeHint,
        fallbackData: {
          name,
          type: typeHint
        }
      });
    }
  }

  profile.comparisons.durability = {
    stu: durability,
    wou: durability,
    mor: Number.isFinite(durability) ? Math.ceil(durability / 2) : null
  };

  if (Number.isFinite(maneuverability)) {
    profile.system.starship.maneuverability = maneuverability;
  }
  if (Number.isFinite(acceleration)) {
    profile.system.starship.acceleration = acceleration;
  }

  return profile;
}

export async function parseImportSource(rawSource, options = {}) {
  const bytes = toByteArray(rawSource);
  const textSource = bytes ? "" : String(rawSource ?? "");
  const trimmed = textSource.trim();
  const parsedJson = !bytes ? tryParseJsonSource(trimmed) : null;

  if (!bytes && !trimmed) {
    throw new Error("Paste source text or choose a file to import.");
  }

  const forcedFormat = options.format && options.format !== "auto" ? options.format : null;
  const extension = getFileExtension(options.sourceFileName);
  const format = forcedFormat
    ?? (bytes
      ? (LEGACY_WALTER_EXTENSIONS.has(extension) ? "legacy" : "legacy")
      : (trimmed.startsWith("<?xml") || trimmed.startsWith("<Hero") ? "xml"
        : trimmed.startsWith("<") ? "html"
        : "text"));

  if (format === "legacy") {
    if (!bytes) {
      throw new Error("Walter AHL/AHF imports require a binary file selection.");
    }
    return parseWalterLegacyBinary(bytes, options);
  }

  if (format === "xml") {
    return parseWalterXml(trimmed, options);
  }

  if (format === "json") {
    if (!parsedJson || !isAlternityActorExport(parsedJson)) {
      throw new Error("The selected JSON source is not a Foundry Alternityd100 actor export.");
    }
    return buildJsonImportProfile(parsedJson);
  }

  if (parsedJson && isAlternityActorExport(parsedJson)) {
    return buildJsonImportProfile(parsedJson);
  }

  if (format === "html") {
    if (/Alternity Hero Sheet/i.test(trimmed) || /Hero's Name:/i.test(trimmed)) {
      return parseWalterHtml(trimmed, options);
    }

    const extracted = htmlToText(trimmed);
    if (/Compartments:\s*[0-9]+/i.test(extracted) || /Maneuv(?:e|a)r\s*rating/i.test(extracted)) {
      return parseStarshipText(extracted);
    }
    return parseCharacterText(extracted, "html", options);
  }

  if (/Compartments:\s*[0-9]+/i.test(trimmed) || /Maneuv(?:e|a)r\s*rating/i.test(trimmed)) {
    return parseStarshipText(trimmed);
  }

  return parseCharacterText(trimmed, "text", options);
}

async function getIndexedPack(pack) {
  const cacheKey = pack.collection;
  if (PACK_INDEX_CACHE.has(cacheKey)) {
    return PACK_INDEX_CACHE.get(cacheKey);
  }

  const index = await pack.getIndex();
  PACK_INDEX_CACHE.set(cacheKey, index);
  return index;
}

async function searchCompendiumItems(name, typeHint, options = {}) {
  const normalizedTarget = normalizeName(name);
  if (!normalizedTarget) {
    return [];
  }

  const maxResults = Math.max(1, asNumber(options.maxResults, 1) ?? 1);
  const minimumScore = asNumber(options.minimumScore, maxResults > 1 ? 28 : 40) ?? 40;
  const targetSystemId = options.targetSystemId ?? null;
  const excludePackageNames = new Set(ensureArray(options.excludePackageNames).map((value) => String(value ?? "").trim()).filter(Boolean));
  const excludeCollectionPrefixes = ensureArray(options.excludeCollectionPrefixes)
    .map((value) => String(value ?? "").trim())
    .filter(Boolean);
  const packs = game.packs.filter((pack) => {
    if (pack.documentName !== "Item") {
      return false;
    }
    if (excludePackageNames.has(pack.metadata.packageName)) {
      return false;
    }
    if (excludeCollectionPrefixes.some((prefix) => String(pack.collection ?? "").startsWith(prefix))) {
      return false;
    }
    if (targetSystemId) {
      if (pack.metadata.packageType === "system" && pack.metadata.packageName !== targetSystemId) {
        return false;
      }
    } else {
      if (pack.metadata.packageType === "system" && pack.metadata.packageName !== "Alternityd100") {
        return false;
      }
    }
    return true;
  });

  const candidates = [];
  for (const pack of packs) {
    const index = await getIndexedPack(pack);
    for (const entry of index) {
      const entryName = entry.name ?? "";
      const normalizedEntry = normalizeName(entryName);
      if (!normalizedEntry) {
        continue;
      }

      const entryType = entry.type ?? entry.system?.type ?? entry.system?.itemType;
      if (typeHint && entryType && entryType !== typeHint) {
        continue;
      }

      const score = scoreCompendiumEntry(normalizedTarget, normalizedEntry, typeHint, entryType);
      if (score < minimumScore) {
        continue;
      }

      candidates.push({
        pack,
        entryId: entry._id,
        score,
        confidence: computeNameConfidence(normalizedTarget, normalizedEntry),
        entryName
      });
    }
  }

  candidates.sort((left, right) => right.score - left.score || right.confidence - left.confidence || left.entryName.localeCompare(right.entryName));

  const uniqueCandidates = [];
  const seen = new Set();
  for (const candidate of candidates) {
    const key = `${candidate.pack.collection}:${candidate.entryId}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    uniqueCandidates.push(candidate);
    if (uniqueCandidates.length >= maxResults) {
      break;
    }
  }

  if (!uniqueCandidates.length) {
    return [];
  }

  if (isHighConfidenceMatch(uniqueCandidates[0])) {
    const exactMatch = await uniqueCandidates[0].pack.getDocument(uniqueCandidates[0].entryId);
    return exactMatch ? [exactMatch] : [];
  }

  return Promise.all(uniqueCandidates.map((candidate) => candidate.pack.getDocument(candidate.entryId)));
}

async function matchCompendiumItem(name, typeHint) {
  const [matched] = await searchCompendiumItems(name, typeHint, { maxResults: 1, minimumScore: 40 });
  return matched ?? null;
}

async function resolveWalterSkillKey(skillId, skillName = "") {
  const catalog = await loadCharacterSkillCatalog();
  if (Number.isFinite(skillId) && catalog.byId.has(skillId)) {
    return catalog.byId.get(skillId).key;
  }

  const normalizedName = normalizeName(skillName);
  if (normalizedName && catalog.byName.has(normalizedName)) {
    return catalog.byName.get(normalizedName).key;
  }

  return "";
}

async function applyWalterSkillToItemData(itemData, itemSpec) {
  const walterSkillId = asNumber(itemSpec?.walterSkillId ?? itemData?.flags?.[MODULE_ID]?.walterSkillId, null);
  if (!itemData?.system || itemData.system.skill) {
    return itemData;
  }

  const resolvedSkill = await resolveWalterSkillKey(walterSkillId, itemSpec?.name || itemData.name || "");
  if (resolvedSkill) {
    itemData.system.skill = resolvedSkill;
  }

  if (Number.isFinite(walterSkillId)) {
    itemData.flags = itemData.flags ?? {};
    itemData.flags[MODULE_ID] = itemData.flags[MODULE_ID] ?? {};
    itemData.flags[MODULE_ID].walterSkillId = walterSkillId;
  }

  return itemData;
}

async function resolveItemData(itemSpec, warnings) {
  const maxMatches = Math.max(1, asNumber(itemSpec.maxMatches, 1) ?? 1);

  if (itemSpec.typeHint === "weapon") {
    const rawWeaponItems = await searchRawWeaponPackItems(itemSpec.name, {
      maxResults: maxMatches,
      minimumScore: maxMatches > 1 ? 28 : 40
    });

    if (rawWeaponItems.length) {
      warnings.push(`Resolved OCR weapon ${itemSpec.name} to ${rawWeaponItems.map((item) => item.fallbackData?.name || item.name).join(", ")}.`);
      return Promise.all(rawWeaponItems.map(async (item, index) => {
        const cloned = normalizeEmbeddedItemData(item.fallbackData);
        if (index === 0 && itemSpec.fallbackData?.name) {
          cloned.name = itemSpec.fallbackData.name;
        }
        return applyWalterSkillToItemData(cloned, itemSpec);
      }));
    }
  }

  const matchedItems = await searchCompendiumItems(itemSpec.name, itemSpec.typeHint, {
    maxResults: maxMatches,
    minimumScore: maxMatches > 1 ? 28 : 40
  });

  if (matchedItems.length) {
    if (itemSpec.typeHint === "weapon") {
      warnings.push(`Resolved OCR weapon ${itemSpec.name} from compendium as ${matchedItems.map((item) => item.name).join(", ")}.`);
    }
    return Promise.all(matchedItems.map(async (matched, index) => {
      const cloned = normalizeEmbeddedItemData(matched.toObject());
      if (itemSpec.fallbackData?.system) {
        cloned.system = foundry.utils.mergeObject(cloned.system ?? {}, itemSpec.fallbackData.system, {
          overwrite: false,
          insertKeys: true,
          insertValues: true
        });
        if (Object.hasOwn(cloned.system, "bulk") && typeof cloned.system.bulk !== "string") {
          cloned.system.bulk = String(cloned.system.bulk);
        }
      }
      if (index === 0 && itemSpec.fallbackData?.name) {
        cloned.name = itemSpec.fallbackData.name;
      }
      return applyWalterSkillToItemData(cloned, itemSpec);
    }));
  }

  const xmlCatalogItems = await searchWalterXmlCatalogItems(itemSpec.name, itemSpec.typeHint, {
    maxResults,
    minimumScore: maxMatches > 1 ? 28 : 40
  });
  if (xmlCatalogItems.length) {
    warnings.push(`Resolved ${itemSpec.name} from module XML as ${xmlCatalogItems.map((item) => item.name).join(", ")}.`);
    return Promise.all(xmlCatalogItems.map(async (xmlItem, index) => {
      const cloned = normalizeEmbeddedItemData(xmlItem.fallbackData);
      if (itemSpec.fallbackData?.system) {
        cloned.system = foundry.utils.mergeObject(cloned.system ?? {}, itemSpec.fallbackData.system, {
          overwrite: false,
          insertKeys: true,
          insertValues: true
        });
      }
      if (index === 0 && itemSpec.fallbackData?.name) {
        cloned.name = itemSpec.fallbackData.name;
      }
      return applyWalterSkillToItemData(cloned, {
        ...xmlItem,
        ...itemSpec,
        walterSkillId: itemSpec.walterSkillId ?? xmlItem.walterSkillId
      });
    }));
  }

  warnings.push(`No compendium match found for ${itemSpec.name}; created a new ${itemSpec.fallbackData?.type || itemSpec.typeHint || "item"}.`);
  return [await applyWalterSkillToItemData(normalizeEmbeddedItemData(itemSpec.fallbackData), itemSpec)];
}

async function buildEmbeddedItems(profile, warnings) {
  const items = [];

  const importedBroadskillsAchievement = await buildImportedBroadskillsAchievement(profile);
  if (importedBroadskillsAchievement) {
    items.push(importedBroadskillsAchievement);
  }

  for (const itemSpec of profile.items) {
    try {
      const resolvedItems = await resolveItemData(itemSpec, warnings);
      items.push(...resolvedItems);
    } catch (error) {
      warnings.push(`Failed to prepare item ${itemSpec.name}: ${error.message}`);
    }
  }
  return items;
}

async function refineTextIdentity(profile, warnings) {
  if (!isCharacterLikeActorType(profile.actorType)) {
    return;
  }

  const descriptor = cleanInlineText(profile.sourceHints?.levelDescriptor);
  if (!descriptor) {
    return;
  }

  const tokens = descriptor.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) {
    return;
  }

  let bestCandidate = null;
  for (let splitIndex = 1; splitIndex < tokens.length; splitIndex += 1) {
    const speciesCandidate = toDisplayCase(tokens.slice(0, splitIndex).join(" "));
    const professionCandidate = toDisplayCase(tokens.slice(splitIndex).join(" "));

    const [speciesMatch, professionMatch] = await Promise.all([
      matchCompendiumItem(speciesCandidate, "race"),
      matchCompendiumItem(professionCandidate, "profession")
    ]);

    const score = (speciesMatch ? 2 : 0) + (professionMatch ? 2 : 0);
    if (!score) {
      continue;
    }

    if (!bestCandidate || score > bestCandidate.score) {
      bestCandidate = {
        score,
        speciesName: speciesMatch?.name || speciesCandidate,
        professionName: professionMatch?.name || professionCandidate,
        matchedSpecies: Boolean(speciesMatch),
        matchedProfession: Boolean(professionMatch)
      };
    }
  }

  if (!bestCandidate) {
    return;
  }

  profile.system.details.species = bestCandidate.speciesName;
  profile.system.details.career = bestCandidate.professionName;
  setProfileItem(profile, bestCandidate.speciesName, "race");
  setProfileItem(profile, bestCandidate.professionName, "profession");

  if (bestCandidate.matchedSpecies || bestCandidate.matchedProfession) {
    const matchedParts = [];
    if (bestCandidate.matchedSpecies) {
      matchedParts.push(`species ${bestCandidate.speciesName}`);
    }
    if (bestCandidate.matchedProfession) {
      matchedParts.push(`profession ${bestCandidate.professionName}`);
    }
    warnings.push(`Matched OCR level line to ${matchedParts.join(" and ")}.`);
  }
}

async function applyCharacterSkillData(actor, profile, warnings) {
  const lookup = getSkillLookup(actor);
  const baseSkillUpdates = {};
  const deferredWeaponStateBySkillId = {};
  const isNpc2 = actor.type === "npc2";
  const weaponBroadOrdinaryBySkillId = {};

  for (const skillEntry of profile.skills) {
    const mappedWeaponSkillId = getWeaponProfessionSkillId(skillEntry);
    if (!mappedWeaponSkillId || !skillEntry.isBroad) {
      continue;
    }

    const ordinary = asNumber(skillEntry.ordinary, null);
    if (ordinary !== null) {
      weaponBroadOrdinaryBySkillId[mappedWeaponSkillId] = ordinary;
    }
  }

  for (const skillEntry of profile.skills) {
    const mappedWeaponSkillId = getWeaponProfessionSkillId(skillEntry);
    const skillId = mappedWeaponSkillId || findSkillId(actor, skillEntry, lookup);
    if (!skillId) {
      if (normalizeName(skillEntry?.name) === "weapons") {
        continue;
      }
      warnings.push(`Could not map imported skill ${skillEntry.name}.`);
      continue;
    }

    const abilityId = actor.system.skills?.[skillId]?.ability;
    const ordinary = asNumber(skillEntry.ordinary, null);
    let ranks = Math.max(0, skillEntry.level ?? 0);

    if (Number.isFinite(ordinary)) {
      if (mappedWeaponSkillId && !skillEntry.isBroad && Number.isFinite(weaponBroadOrdinaryBySkillId[mappedWeaponSkillId])) {
        ranks = Math.max(0, ordinary - weaponBroadOrdinaryBySkillId[mappedWeaponSkillId]);
      } else {
        const inferredAbilityId = abilityId || (mappedWeaponSkillId ? getWeaponProfessionAbilityKey(mappedWeaponSkillId) : null);
        const importedAbilityScore = getImportedAbilityScoreForSkill(profile, skillEntry, inferredAbilityId);
        ranks = Math.max(0, ordinary - (importedAbilityScore ?? 0));
      }
    }

    if (mappedWeaponSkillId) {
      const current = deferredWeaponStateBySkillId[skillId] ?? { rank: 0, hasBroad: false };
      deferredWeaponStateBySkillId[skillId] = {
        rank: Math.max(current.rank, ranks),
        hasBroad: current.hasBroad || Boolean(skillEntry.isBroad)
      };
      continue;
    }

    baseSkillUpdates[`system.skills.${skillId}.show`] = true;
    baseSkillUpdates[`system.skills.${skillId}.ranks`] = skillEntry.isBroad ? 0 : ranks;
    if (isNpc2 && (skillEntry.isBroad || ranks > 0)) {
      baseSkillUpdates[`system.skills.${skillId}.enabled`] = true;
    }
  }

  if (Object.keys(baseSkillUpdates).length) {
    await actor.update(baseSkillUpdates);
  }

  const deferredWeaponUpdates = {};
  for (const [skillId, state] of Object.entries(deferredWeaponStateBySkillId)) {
    deferredWeaponUpdates[`system.skills.${skillId}.ranks`] = state.rank;
    deferredWeaponUpdates[`system.skills.${skillId}.show`] = true;
    if (isNpc2 && (state.hasBroad || state.rank > 0)) {
      deferredWeaponUpdates[`system.skills.${skillId}.enabled`] = true;
    }
  }

  if (Object.keys(deferredWeaponUpdates).length) {
    await actor.update(deferredWeaponUpdates);
  }
}

async function applyDerivedVarianceModifiers(actor, profile, warnings) {
  if (profile.actorType === "character") {
    const actionCheck = profile.comparisons.actionCheck ?? {};
    const actualActionCheck = actor.system.attributes.actchk;

    const bonusDelta = numberDifference(actionCheck.ordinary, actualActionCheck?.ordinary);
    if (bonusDelta) {
      await pushModifier(actor, makeModifier({
        name: "Imported Action Check Bonus",
        modifier: bonusDelta,
        effectType: EFFECT_TYPE.initiative,
        valueAffected: "bonus",
        notes: "Imported value differed from the system-calculated action check."
      }));
      warnings.push(`Applied action check bonus modifier ${bonusDelta >= 0 ? "+" : ""}${bonusDelta} to match the imported ordinary score.`);
    }

    const stepDelta = numberDifference(actionCheck.step, actualActionCheck?.step?.total);
    if (stepDelta) {
      await pushModifier(actor, makeModifier({
        name: "Imported Action Check Step",
        modifier: stepDelta,
        effectType: EFFECT_TYPE.initiative,
        valueAffected: "steps",
        notes: "Imported action check die differed from the system-calculated value."
      }));
      warnings.push(`Applied action check step modifier ${stepDelta >= 0 ? "+" : ""}${stepDelta}.`);
    }

    const aprDelta = numberDifference(actionCheck.actions, actualActionCheck?.apr);
    if (aprDelta) {
      await pushModifier(actor, makeModifier({
        name: "Imported Actions Per Round",
        modifier: aprDelta,
        effectType: EFFECT_TYPE.actions,
        notes: "Imported APR differed from the system-calculated value."
      }));
      warnings.push(`Applied actions-per-round modifier ${aprDelta >= 0 ? "+" : ""}${aprDelta}.`);
    }

    for (const hitPointKey of ["stu", "wou", "mor"]) {
      const importedValue = asNumber(profile.comparisons.durability?.[hitPointKey], null);
      const actualValue = asNumber(actor.system.attributes?.[hitPointKey]?.max, null);
      const delta = numberDifference(importedValue, actualValue);
      if (!delta) {
        continue;
      }

      await pushModifier(actor, makeModifier({
        name: `Imported ${hitPointKey.toUpperCase()} Variance`,
        modifier: delta,
        effectType: EFFECT_TYPE.hitPoints,
        valueAffected: hitPointKey,
        notes: "Imported durability differed from the system-calculated value."
      }));
      warnings.push(`Applied ${hitPointKey.toUpperCase()} modifier ${delta >= 0 ? "+" : ""}${delta}.`);
    }

    for (const speedKey of ["walk", "run", "sprint", "easyswim", "swim"]) {
      const importedValue = asNumber(profile.comparisons.movement?.[speedKey], null);
      const actualValue = asNumber(actor.system.attributes?.speed?.[speedKey]?.value, null);
      const delta = numberDifference(importedValue, actualValue);
      if (!delta) {
        continue;
      }

      await pushModifier(actor, makeModifier({
        name: `Imported ${speedKey} Speed`,
        modifier: delta,
        effectType: EFFECT_TYPE.specificSpeed,
        valueAffected: speedKey,
        notes: "Imported movement differed from the system-calculated speed."
      }));
      warnings.push(`Applied ${speedKey} speed modifier ${delta >= 0 ? "+" : ""}${delta}.`);
    }

    const lookup = getSkillLookup(actor);
    for (const skillEntry of profile.skills) {
      const skillId = findSkillId(actor, skillEntry, lookup);
      if (!skillId) {
        continue;
      }

      const actualSkill = actor.system.skills?.[skillId];
      const stepDeltaSkill = numberDifference(skillEntry.step, actualSkill?.step);
      if (stepDeltaSkill) {
        await pushModifier(actor, makeModifier({
          name: `Imported ${actualSkill.label} Step`,
          modifier: stepDeltaSkill,
          effectType: EFFECT_TYPE.skill,
          valueAffected: skillId,
          notes: "Imported skill step die differed from the system-calculated value."
        }));
        warnings.push(`Applied skill step modifier ${stepDeltaSkill >= 0 ? "+" : ""}${stepDeltaSkill} for ${actualSkill.label}.`);
      }

      const ordinaryDelta = numberDifference(skillEntry.ordinary, actualSkill?.base);
      if (ordinaryDelta) {
        warnings.push(`Imported ordinary score for ${actualSkill.label} differs by ${ordinaryDelta >= 0 ? "+" : ""}${ordinaryDelta} after rank import. Review this skill manually.`);
      }
    }
  }

  if (profile.actorType === "starship") {
    const maneuverability = asNumber(profile.system.starship?.maneuverability, null);
    if (maneuverability !== null) {
      await actor.update({ "system.attributes.maneuverability.base": maneuverability });
    }

    const acceleration = asNumber(profile.system.starship?.acceleration, null);
    if (acceleration !== null) {
      await actor.update({ "system.attributes.accel.base": acceleration });
    }
  }
}

function buildActorData(profile, folderId) {
  const isCharacterLike = isCharacterLikeActorType(profile.actorType);
  const isNpc2 = profile.actorType === "npc2";
  const actorData = {
    name: profile.name,
    type: profile.actorType,
    folder: folderId || null,
    system: {},
    flags: {
      [MODULE_ID]: {
        sourceFormat: profile.sourceFormat,
        importedAt: new Date().toISOString()
      }
    }
  };

  if (isCharacterLike) {
    const abilityUpdates = isNpc2 ? buildNpc2AbilityUpdates(profile) : buildCharacterAbilityUpdates(profile);
    for (const [path, score] of Object.entries(abilityUpdates)) {
      setIfFinite(actorData, path, score);
    }

    if (isNpc2) {
      const conScore = asNumber(profile.system?.abilities?.con, null);
      if (conScore !== null) {
        const hitPoints = Math.max(0, conScore * 2);
        foundry.utils.setProperty(actorData, "system.attributes.hp.max", hitPoints);
        foundry.utils.setProperty(actorData, "system.attributes.hp.value", hitPoints);
      }

      const gmNotesParts = [
        String(profile.system.details?.biography?.gmNotes || "").trim(),
        buildImportedSourceTextGmNotes(profile),
        buildNpc2WeaponSkillsText(profile)
      ].filter(Boolean);
      if (gmNotesParts.length) {
        foundry.utils.setProperty(actorData, "system.details.biography.gmNotes", gmNotesParts.join("\n\n"));
      }
    }

    if (profile.system.details?.species) {
      foundry.utils.setProperty(actorData, "system.details.species", profile.system.details.species);
    }
    if (profile.system.details?.player) {
      foundry.utils.setProperty(actorData, "system.details.player", profile.system.details.player);
    }
    if (profile.system.details?.career) {
      foundry.utils.setProperty(actorData, "system.details.career", profile.system.details.career);
    }
    if (profile.system.details?.gender) {
      foundry.utils.setProperty(actorData, "system.details.gender", profile.system.details.gender);
    }
    if (profile.system.details?.setting) {
      foundry.utils.setProperty(actorData, "system.details.setting", profile.system.details.setting);
    }
    if (profile.system.details?.gm) {
      foundry.utils.setProperty(actorData, "system.details.gm", profile.system.details.gm);
    }
    if (profile.system.details?.socAttributes) {
      const socAttributes = profile.system.details.socAttributes;
      if (socAttributes.Motivation) {
        foundry.utils.setProperty(actorData, "system.details.socAttributes.Motivation", socAttributes.Motivation);
      }
      if (socAttributes.Moral) {
        foundry.utils.setProperty(actorData, "system.details.socAttributes.Moral", socAttributes.Moral);
      }
      if (socAttributes.Trait1) {
        foundry.utils.setProperty(actorData, "system.details.socAttributes.Trait1", socAttributes.Trait1);
      }
      if (socAttributes.Trait2) {
        foundry.utils.setProperty(actorData, "system.details.socAttributes.Trait2", socAttributes.Trait2);
      }
    }

    const biography = buildBiography(profile);
    if (biography) {
      foundry.utils.setProperty(actorData, "system.details.biography.value", biography);
    }
  }

  if (profile.actorType === "starship") {
    foundry.utils.setProperty(actorData, "system.details.role", profile.system.details?.role || "civilian");
    const biography = buildBiography(profile);
    if (biography) {
      foundry.utils.setProperty(actorData, "system.biography", biography);
    }
  }

  return actorData;
}

function renderImportSummary(actor, warnings) {
  const list = warnings.length
    ? `<ul>${warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join("")}</ul>`
    : "<p>No warnings.</p>";

  new Dialog({
    title: `Imported ${actor.name}`,
    content: `
      <div class="alternity-importer-summary">
        <p><strong>${escapeHtml(actor.name)}</strong> was created as a ${escapeHtml(actor.type)}.</p>
        <h3>Warnings and Review Notes</h3>
        ${list}
      </div>
    `,
    buttons: {
      ok: {
        label: "Close"
      }
    }
  }).render(true);
}
export async function importParsedProfile(profile, options = {}) {
  if (profile?.sourceFormat === "foundry-json" && game.system?.id === "sfrpg") {
    return importAlternityJsonActorToSfrpg(profile.sourceActor, options);
  }

  const warnings = [...(profile.warnings ?? [])];

  console.warn("[alternityd100-importer] importParsedProfile:start", {
    build: IMPORTER_BUILD_STAMP,
    actorName: profile.name,
    actorType: profile.actorType,
    itemSpecs: (profile.items ?? []).map((item) => ({ name: item.name, typeHint: item.typeHint, maxMatches: item.maxMatches ?? 1 })),
    initialWarnings: warnings
  });

  await refineTextIdentity(profile, warnings);
  await refineTextSkills(profile, warnings);

  const actorData = buildActorData(profile, options.folderId);
  const actor = await Actor.create(actorData);
  if (!actor) {
    throw new Error("Failed to create the actor document.");
  }

  const embeddedItems = await buildEmbeddedItems(profile, warnings);
  console.warn("[alternityd100-importer] importParsedProfile:embeddedItems", {
    build: IMPORTER_BUILD_STAMP,
    embeddedItemCount: embeddedItems.length,
    embeddedItems: embeddedItems.map((item) => ({ name: item.name, type: item.type }))
  });
  if (embeddedItems.length) {
    await actor.createEmbeddedDocuments("Item", embeddedItems);
  }

  if (isCharacterLikeActorType(profile.actorType)) {
    await applyCharacterSkillData(actor, profile, warnings);
  }

  await applyDerivedVarianceModifiers(actor, profile, warnings);

  const importedNotes = warnings.length ? warnings : ["Imported without parse warnings."];
  await actor.update({ [`flags.${MODULE_ID}.warnings`]: importedNotes });

  console.warn("[alternityd100-importer] importParsedProfile:complete", {
    build: IMPORTER_BUILD_STAMP,
    actorId: actor.id,
    finalWarnings: warnings
  });

  actor.sheet?.render?.(true);
  renderImportSummary(actor, warnings);

  return { actor, warnings };
}

export async function importSourceText(rawText, options = {}) {
  const profile = await parseImportSource(rawText, options);
  return importParsedProfile(profile, options);
}
