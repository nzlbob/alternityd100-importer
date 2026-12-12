## SFRPG Import Notes

Goal: update this importer so it can import Alternity content into Starfinder worlds running the `sfrpg` system with the `sf-alternity` module enabled.

## Target Environment

- Target system id: `sfrpg`
- Target overlay module: `sf-alternity`
- Importer module under change: `alternityd100-importer`

## Working Inputs

- Alternity item XML samples: `docs/import samples/items/data`
- Sample Starfinder item exports: `docs/SFRPG/sample SFfiles`
- Actor conversion reference: `docs/SFRPG/SF-ACharConv.md`
- Item conversion review matrix: `docs/SFRPG/SFRPG-ITEM-CONVERSION-MASTER.md`

## Reference Paths (read-only)

- sf-alternity module:
  `E:\FoundryVTT\Data\modules\sf-alternity`
- Starfinder system source:
  `E:\FoundryVTT\Data\foundryvtt-starfinder-development`
- Starfinder Git repository:
  `https://github.com/foundryvtt-starfinder/foundryvtt-starfinder`
- Foundry core scripts and templates:
  `C:\Program Files\Foundry Virtual Tabletop\resources\app\public\scripts`
  `C:\Program Files\Foundry Virtual Tabletop\resources\app\templates`

Do not alter those reference paths. Any implementation work must stay inside this module.

## Current Importer Control Points

- `module.json` currently restricts the module relationship to `Alternityd100`.
- `scripts/main.js` currently hard-gates both actor and item import UI to `game.system.id === "Alternityd100"`.
- `scripts/importer-core.js` contains the actor import pipeline and several Alternityd100-specific schema and compendium assumptions.
- `scripts/item-importer-core.js` contains the standalone item import pipeline and the current XML root parsers for weapons, armor, equipment, species, achievements, cyberware, and psionic skills.

## Implementation Notes

- Treat Starfinder support as a system adapter problem, not as scattered special-case conditionals.
- Reuse the existing Alternity XML parsers where possible, but map their outputs into Starfinder and sf-alternity document shapes before `Item.createDocuments()` or actor embedded item creation.
- Use the sample SFRPG exports as the target shape references for world items.
- Use `SF-ACharConv.md` as the actor-side rules source for ability, skill, feat, FX, and psionic conversion.

## To Do

### Phase 1: Permit `sfrpg` as a target

1. Update `module.json` so the module can load for both `Alternityd100` and `sfrpg`.
2. Replace the hard-coded Alternityd100 gating in `scripts/main.js` with a permitted-system check that allows both `Alternityd100` and `sfrpg`.
3. Keep the importer UI labels generic for first delivery so the same buttons work in both systems without duplicate app classes or split templates.

### Phase 2: Define item conversion

1. Use `docs/SFRPG/SFRPG-ITEM-CONVERSION-MASTER.md` as the approved source of truth for first-delivery item mappings.
2. Implement the approved first-delivery mapping:
  weapon -> `weapon`
  armor -> `equipment`
  shield -> `equipment`
  general equipment -> `equipment`
  species -> `race`
  achievement/perk/flaw/proficiency -> `feat`
  psionic or FX powers -> `spell`
  cyberware -> `equipment` for first pass, with augmentation refinement deferred
3. Implement the approved field-level rules for target types:
  direct PL-to-level mapping,
  bulk policy of `< 1 = L` and otherwise `ceil(mass / 2)`,
  compendium-match-first for proficiencies and known equivalents,
  short-range-as-primary Starfinder range,
  ordinary-damage-as-base with mortal damage pushed into critical handling,
  sf-alternity overlay and category flags on imported SFRPG items.
4. Preserve unsupported or lossy details in importer flags and descriptions instead of blocking import.

### Phase 3: Refactor item import assumptions

1. Audit `scripts/item-importer-core.js` for Alternity-only fields such as `progressLevel`, `availability`, `firepower`, `LI/HI/EN/PSI`, and skill resolution assumptions.
2. Move those assumptions behind a system-aware mapping layer for `Alternityd100` vs `sfrpg` output.
3. Replace the current direct write shapes with Starfinder-compatible item builders when `game.system.id === "sfrpg"`.
4. Populate `sf-alternity` overlay flags directly during SFRPG item creation, including skill-point cost category, spell type flags, and species adjustments where the source data supports them.

### Phase 4: Define actor conversion

1. Define Alternity actor type mappings for `character` and `npc2`.
2. Use `docs/SFRPG/SF-ACharConv.md` to define rules for:
   ability score conversion,
   level mapping,
   HP, SP, and RP derivation,
   profession-to-class mapping,
   skill rank conversion,
   feats and proficiencies,
   FX and psionic powers,
   spell-equivalent creation.
3. Define how actor-embedded items differ from standalone world item imports under Starfinder.

### Phase 5: Refactor actor import assumptions

1. Audit `scripts/importer-core.js` for Alternityd100-specific schema assumptions, including details fields, ability keys, skill loading, damage typing, and compendium/template fetches.
2. Remove hard-coded dependencies on Alternityd100 template and pack paths where Starfinder imports need different target data.
3. Review `scripts/skill-id-map.json` and decide whether to extend it or add a Starfinder-specific mapping layer.
4. Review compendium matching so it works without assuming the source package name is `Alternityd100`.

### Phase 6: Validate against samples

1. Use `docs/import samples/items/data` as source fixtures for item import tests.
2. Use `docs/SFRPG/sample SFfiles` as target shape references for SFRPG world items.
3. Add smoke tests for:
   standalone item import into world directories,
   actor import into `character`,
   actor import into `npc2`,
   embedded item creation,
   compendium matching behavior,
   sf-alternity flag population.
4. Record any deferred scope for first delivery, including starships, vehicles, unsupported damage models, unsupported perks/flaws, and item classes without clean SFRPG equivalents.

## Approved First Delivery Decisions

1. Generic equipment normalizes to Starfinder `equipment` and keeps the original Alternity category in importer flags.
2. Cyberware is in scope for first delivery as `equipment`, not blocked behind augmentation-specific schema work.
3. Proficiencies, iconic feats, and known species should compendium-match first; create a new imported item only when no clean equivalent exists.
4. Damage collapses to a single primary Starfinder profile, with stun and nonlethal behavior represented through weapon properties and mortal damage represented through critical handling.
5. Medium and long range bands remain in importer flags and description text even when only short range maps into the primary Starfinder range field.
