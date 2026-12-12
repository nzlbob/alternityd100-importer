# SFRPG Item Conversion Master

Purpose: define the approved item type mapping and field conversion rules needed to import Alternity XML item data into Starfinder world items for `sfrpg` with `sf-alternity`.

## Scope

- Source importer code: `scripts/item-importer-core.js`
- Source XML fixture folder: `docs/import samples/items/data`
- Target item shape references: `docs/SFRPG/sample SFfiles`
- Actor-side rules reference: `docs/SFRPG/SF-ACharConv.md`

## Source Families Recognized Today

The current item importer already parses these XML roots:

| XML root | Sample source files | Current parser | Current emitted family |
| --- | --- | --- | --- |
| `AttackForms` | `weapon_Core.xml`, `weapon_SD AEG.xml`, `weapon_Externals.xml`, `weapon_Dragon 273.xml` | `parseWeaponItems()` | weapon |
| `ArmorList` | `armor_Core.xml`, `armor_SD AEG.xml` | `parseArmorItems()` | armor or shield/equipment |
| `Equipment` | `equip_core.xml`, `equip_SD AEG.xml` | `parseEquipmentItems()` | equipment subclasses |
| `SpeciesList` | `species.xml` | `parseSpeciesItems()` | race |
| `Achievements` | `achieve.xml` | `parseAchievementItems()` | achievement |
| `CyberwareList` | `cyberware.xml` | `parseCyberwareItems()` | cyberware |
| `Skills` | `psiskills_core.xml`, `psiskills_Mindwalking.xml`, `fxskills_Beyond Science.xml` | `parsePsionicItems()` or reference-only skill catalog | psionic/FX spell-like items or skill references |

## Target Item References Available

The existing SFRPG export samples cover these target document types:

| Sample export | SFRPG type | Notes |
| --- | --- | --- |
| `fvtt-Item-weapon-udJclyu5OeG1bAzs.json` | `weapon` | Base weapon shape plus `sf-alternity` overlay flags |
| `fvtt-Item-armor-hGbS5Pv2iORwPzwq.json` | `equipment` | Armor is represented as `equipment` with `system.armor.*` |
| `fvtt-Item-contact-89By6bzowPPGEvjO.json` | `spell` | Psionic power represented as `spell` with `sf-alternity` spell flags |
| `fvtt-Item-ambidextrous-PLqjToD7oAsXoJCO.json` | `feat` | Perk/achievement-like item with modifiers |
| `fvtt-Item-light-armor-proficiency-RbAOd8DeGs8NB54x.json` | `feat` | Reference proficiency item |
| `fvtt-Item-small-arm-proficiency-eXD7gTA4afwSdif2.json` | `feat` | Reference weapon proficiency item |
| `fvtt-Item-weren-Zw0QQsDyc3maYAM0.json` | `race` | Species target with modifiers and `sf-alternity` species flags |

## Approved Type Mapping

| Alternity source family | Typical source | Approved SFRPG target type | Approved mapping decision |
| --- | --- | --- | --- |
| Weapon | `AttackForms` | `weapon` | Import as Starfinder `weapon` items with converted damage, range, capacity, usage, and sf-alternity overlay flags |
| Armor | `ArmorList` | `equipment` | Import as Starfinder `equipment` items using `system.armor.*` for protective values |
| Shield | `ArmorList` entries containing shield | `equipment` | Import as generic `equipment` with shield semantics preserved in description and modifiers instead of a custom type |
| General equipment | `Equipment` | `equipment` | Normalize all general equipment to Starfinder `equipment`; preserve original Alternity class/category in importer flags |
| Species | `SpeciesList` | `race` | Import as `race` items with species modifiers and `sf-alternity` species metadata |
| Achievement | `Achievements` | `feat` | Import achievements, perks, flaws, proficiencies, and ability boosts as `feat` items |
| Weapon or armor proficiency | `Achievements` or imported special cases | `feat` | Match to an existing SFRPG feat first; create a new imported feat only when no existing equivalent is available |
| Psionic power | `Skills` with `PsiType > 0` | `spell` | Import as `spell` with `flags["sf-alternity"].spells.type.psionic = true` |
| FX power | `Skills` FX files | `spell` | Import as `spell` with `flags["sf-alternity"].spells.type.fx = true` |
| Cyberware | `CyberwareList` | `equipment` | First delivery imports cyberware as Starfinder `equipment` with augmentation intent preserved in flags and description; do not block delivery on augmentation-specific schema work |

## Approved Conversion Policies

### Item class normalization

- All generic Alternity equipment imports normalize to Starfinder `equipment`.
- Original Alternity `Class`, `Category`, and any subtype hints stay in `flags.alternityd100-importer` for later filtering or refinement.
- Shields stay `equipment`; no new Starfinder-only shield subtype is introduced in the importer.
- Cyberware is in scope for first delivery, but it is imported conservatively as `equipment` until a dedicated augmentation mapping is implemented.

### Bulk policy

- Alternity `Mass` and `ExtMass` convert to Starfinder `bulk` using a lightweight scale intended to avoid overweight results.
- `Mass < 1` becomes `L`.
- `Mass >= 1` becomes `ceil(Mass / 2)` as a numeric bulk value.
- Armor follows the same bulk rule, with the practical examples already noted by the user: values below `2` often resolve to `L`, and `Mass = 2` resolves to `1` bulk.
- The original Alternity mass value remains in importer flags for auditing.

### PL-to-level policy

- Alternity `PL` maps directly to Starfinder `system.level` for first delivery.
- If a future pass finds item families where PL and SFRPG level must diverge, that family can override the default rule.

### Compendium-match policy

- Attempt a name-first compendium match for proficiencies, iconic feats, and known species before creating a new imported item.
- Use the imported item only when there is no clean SFRPG or sf-alternity equivalent.
- When a compendium match is used, preserve the Alternity source record in importer flags so the link remains traceable.

### Damage policy

- Alternity damage imports into Starfinder as a single primary damage expression plus optional properties and critical effects.
- Damage type mapping is semantic rather than literal:
	- `LI` maps to `bludgeoning` or `slashing`, whichever better matches the weapon name or source text.
	- `HI` maps to `piercing` by default.
	- `EN` maps to an energy descriptor chosen from `fire`, `cold`, `electricity`, `acid`, or `sonic`; keyword matching decides the specific type and defaults to `fire` when nothing else is present.
	- `PSI` does not become a core Starfinder damage type; preserve it in flags and represent psionic attack context through item description and `sf-alternity` spell flags where relevant.
- Ord/Good/Amazing damage bands collapse to one Starfinder weapon damage profile:
	- Prefer the ordinary damage band as the base damage formula.
	- If a pre-import option is later exposed, allow selecting ordinary, good, or amazing as the base band.
	- If all bands are stun-only, mark the weapon as nonlethal.
	- If any band includes stun while others are lethal, mark the weapon with the Starfinder stun property.
	- If a mortal-damage band exists, place the mortal expression into a critical damage or critical effect section instead of a second base damage line.
- Firepower does not map to a native SFRPG weapon field in first delivery; preserve it in importer flags and description text.

### Range policy

- Alternity short/medium/long range bands do not map directly to Starfinder's single range value.
- Use the Alternity short range as `system.range.value`.
- Convert Alternity 2-meter increments to Starfinder 5-foot increments.
- Preserve medium and long range bands in description text and importer flags.

### Mode and ammunition policy

- `ClipSize` maps to `system.capacity.max` and `system.capacity.value` starts full on created world items unless a later import option says otherwise.
- Add Starfinder container storage metadata only when the target weapon sample requires it; otherwise keep capacity on the base item without fabricating unsupported ammo slots.
- `Mode` maps into weapon properties:
	- automatic mode sets `system.properties.automatic.value = true`
	- burst mode is preserved in description text and importer flags until a confirmed native property is identified
	- indirect heavy fire sets the explode property when the skill and weapon type indicate indirect heavy weapons

### Armor policy

- Armor category derives from the associated armor skill or source text.
- Armor skill ids map directly to Starfinder armor classes:
	- `Armor Operation` (`SkillID 0`) -> `light`
	- `Combat armor` (`SkillID 1`) -> `heavy`
	- `Powered armor` (`SkillID 2`) -> `heavy` for SFRPG schema compliance, while preserving the powered-armor source classification in importer flags
- Map protective values into Starfinder armor as follows:
	- average the Alternity `HI` protection expression and round up for the base armor bonus
	- use that armor bonus to derive Starfinder `KAC`
	- use the corresponding energy protection reading from `En` to derive `EAC`
- `AP` converts to armor check penalty by averaging the Alternity value and rounding up.
- Toughness modifies both armor calculations before conversion:
	- toughness `2` contributes `+4` to both effective `HI` and `En`
	- toughness `3` contributes `+4` to both effective `HI` and `En`
- Preserve original `LI`, `HI`, `En`, `Toughness`, and `AP` source values in importer flags for later recalculation.

### Species policy

- Species import as `race` items.
- Species ability range data does not map directly into the item as min/max ranges; instead use the approved actor conversion tables when deriving ability modifiers and racial adjustments.
- Free skills do not continue using the Alternity broad-skill structure in Starfinder output; convert them into race modifiers, granted proficiencies, or descriptive grants depending on the target capability.
- Species stamina, HP, AC, or skill-point adjustments become active `system.modifiers` plus `sf-alternity` species flags where the sample exports already demonstrate that pattern.

### Achievement, perk, flaw, and proficiency policy

- All of these import as `feat` items.
- Skill-point costs store in `flags["sf-alternity"].skillPointCost` using the category that best matches the imported feat.
- Profession restrictions become readable `system.requirements` text and also remain in importer flags.
- Ability increases and persistent rule benefits should become concrete Starfinder modifier entries whenever the source can be parsed into a stable modifier.
- Proficiencies should compendium-match to existing Starfinder feats first.

### FX and psionic power policy

- FX and psionic powers import as `spell` items.
- Their level is derived from the imported rank or power tier, using the nearest matching spell level for first delivery.
- Range and duration may use formulas when the exported sf-alternity samples already do so; otherwise preserve exact imported text in description fields and set the closest valid SFRPG structural value.
- Save type and descriptor should be parsed where possible; otherwise leave the structural save blank and retain the original save rule in the description.

## Field Conversion Matrix

### Common fields for all emitted SFRPG items

| Source meaning | Alternity source examples | Target field | Rule |
| --- | --- | --- | --- |
| Item name | `Name` | `name` | Copy as-is, trim whitespace |
| Publication source | `Source` | `system.source` | Copy human-readable source label |
| Long description | notes, skill text, special notes | `system.description.value` | Build HTML from summary plus imported notes |
| Quantity | `Number` | `system.quantity` | Default to `1` when missing |
| Cost | `Cost`, `ExtCost` | `system.price` | Numeric value, preserve original source text in module flags if needed |
| Mass/Bulk | `Mass`, `ExtMass` | `system.bulk` | Convert using approved policy: `< 1 = L`, otherwise `ceil(mass / 2)` |
| PL | `PL` | `system.level` | Map directly for first delivery |
| Source traceability | any XML attributes | `flags.alternityd100-importer.*` | Preserve original ids, source labels, and import kind |
| sf-alternity overlay | n/a | `flags["sf-alternity"].overlay` | Set enabled and version fields on Starfinder-target items |

### Weapon conversion

| Alternity source field | Target field | Approved rule |
| --- | --- | --- |
| `Name` | `name` | Copy as-is |
| `DamageType` | `system.damage.parts` and descriptors | Map `LI` to `bludgeoning` or `slashing`, `HI` to `piercing`, `EN` to context-driven energy damage, and preserve `PSI` in flags plus descriptive text |
| `AttackDamage` | `system.damage.parts` | Use ordinary damage as the base formula, optionally allow later selection of good or amazing, mark all-stun weapons as nonlethal, mark mixed stun weapons with the stun property, and move mortal damage into critical damage/effect |
| `Type` | `system.weaponType` | Derive melee, ranged, heavy, explosive, or grenade behavior from weapon type plus linked skill |
| `Range` | `system.range` | Use short range as the Starfinder range and convert 2-meter steps to 5-foot increments; preserve medium and long in flags and description |
| `ClipSize` | `system.capacity.max` | Carry over directly to item capacity |
| `Mode` | `system.properties` and importer flags | Set automatic when supported, preserve burst in flags/description, and set explode for indirect heavy weapons |
| `SkillID` | feat/proficiency linkage and importer flags | Resolve against target proficiencies first, otherwise preserve the skill link in importer flags |
| `Mass` | `system.bulk` | Convert with the approved bulk policy |
| `Cost` | `system.price` | Convert numeric cost directly |

### Armor and shield conversion

| Alternity source field | Target field | Approved rule |
| --- | --- | --- |
| `Name` | `name` | Copy as-is |
| armor category | `system.armor.type` | Map `SkillID 0` to `light`, `SkillID 1` to `heavy`, and `SkillID 2` to `heavy` for schema compliance; preserve powered-armor origin in importer flags |
| `LI`, `HI`, `En` | `system.armor.eac`, `system.armor.kac`, modifiers | Derive `KAC` from the averaged HI protection value and `EAC` from the corresponding energy protection value |
| `AP` | `system.armor.acp` or equivalent penalty field/modifier | Average and round up to produce Starfinder armor check penalty |
| `Toughness` | derived armor conversion plus importer flags | Apply `+4` for good toughness and `+8` for amazing toughness to the effective HI side before conversion; preserve raw source values in flags |
| `Mass` | `system.bulk` | Convert with the approved bulk policy |
| `Cost` | `system.price` | Convert numeric cost directly |

### Equipment conversion

| Alternity source field | Target field | Approved rule |
| --- | --- | --- |
| `Class` or `Category` | `type = equipment`, importer flags | Normalize to Starfinder `equipment` and preserve original class/category in flags |
| `Number` | `system.quantity` | Carry over directly |
| `ExtCost` or `Cost` | `system.price` | Carry over directly |
| `ExtMass` or `Mass` | `system.bulk` | Convert with the approved bulk policy |
| `PL` | `system.level` | Map directly for first delivery |
| narrative notes | `system.description.value` | Preserve in formatted description |

### Species conversion

| Alternity source field | Target field | Approved rule |
| --- | --- | --- |
| species name | `name` | Copy as-is |
| description and traits | `system.description.value` | Preserve and format |
| free skills | modifiers, granted capabilities, and importer flags | Convert into race-granted capabilities instead of Alternity broad-skill structures |
| STR/DEX/CON/INT/WIL/PER ranges | `system.abilityMods` and modifiers | Derive species effects from the approved actor/species conversion rules rather than storing raw min/max ranges |
| species stamina or HP adjustments | `system.modifiers` | Represent as active modifiers following the existing `Weren` sample pattern |
| species skill point adjustment | `flags["sf-alternity"].species.maxSkillPointsAdjustment` | Populate when the source species changes the effective skill-point ceiling or baseline |

### Achievement, perk, flaw, and proficiency conversion

| Alternity source field | Target field | Approved rule |
| --- | --- | --- |
| achievement name | `name` | Copy as-is |
| descriptive text | `system.description.value` | Preserve in the feat description |
| profession restrictions | `system.requirements` and importer flags | Preserve as readable requirements text and keep source restrictions in flags |
| point cost | `flags["sf-alternity"].skillPointCost` | Store in sf-alternity skill-point cost metadata using the mapped feat category |
| granted modifiers | `system.modifiers` | Convert to explicit Starfinder modifier entries when the effect is parseable; otherwise preserve the rule text only |
| proficiencies | `type = feat` | Compendium-match existing proficiency feats first and only create imported feats when needed |

### FX and psionic power conversion

| Alternity source field | Target field | Approved rule |
| --- | --- | --- |
| power name | `name` | Copy as-is |
| rank or level | `system.level` | Convert to the nearest matching Starfinder spell-level analogue for first delivery |
| range text | `system.range` | Convert to structured Starfinder range fields where possible and otherwise preserve the exact text in description |
| duration text | `system.duration` | Convert to structured duration fields where possible and otherwise preserve the exact text in description |
| save text | `system.save` | Populate save type and descriptor when parseable; otherwise keep the original rule text in description |
| FX vs psionic family | `flags["sf-alternity"].spells.type` | Set `fx` or `psionic` booleans directly |
| narrative body text | `system.description.value` | Preserve as HTML |

## Implementation Constraints

- Do not modify the Starfinder system source or the `sf-alternity` module.
- Target Foundry v14 behavior only.
- Keep importer changes inside this module and prefer a Starfinder adapter layer over branching inside every parser.
- Preserve source traceability in module flags so failed mappings can be debugged after import.

## Approved Decisions Summary

1. Generic equipment normalizes to Starfinder `equipment` and preserves finer-grained Alternity categories in importer flags.
2. Cyberware is included in first delivery as `equipment`, not deferred behind augmentation-specific schema work.
3. Bulk converts from mass using `< 1 = L`, otherwise `ceil(mass / 2)`.
4. Damage collapses to one primary Starfinder profile, with mortal damage moved into critical handling and stun/nonlethal represented with weapon properties.
5. Proficiencies, iconic feats, and known species should compendium-match first; the importer only creates a new item when no clean equivalent exists.
6. Range uses the Alternity short band as the Starfinder range value while preserving medium and long bands in flags and description.

## Suggested First Delivery

1. Weapons
2. Armor
3. General equipment
4. Species
5. Achievements and proficiencies as feats
6. Psionic and FX powers as spells
7. Cyberware as first-pass `equipment`, with augmentation-specific refinement deferred to a later pass