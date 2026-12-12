# Alternity -> SFRPG Actor Cross Matrix (Draft 1)

Purpose: define a reviewable crosswalk for importing Alternity JSON actors and embedded items into SFRPG actor documents.

Scope in this draft:
- Source actor gating: `_stats.systemId == "Alternityd100"`
- Actor type transforms requested:
  - `character -> character`
  - `character -> npc2`
  - `npc -> npc2`
   - `starship -> starship` (crew assignments excluded)
- Embedded item transforms requested:
  - species item (`race`) -> species target (`race` in SFRPG schema)
  - class/profession -> class

Notes:
- SFRPG uses `race` item type (not `species`) for species documents.
- Profession sources in Alternity samples are item type `profession`; target class item in SFRPG is type `class`.
- This is a matrix/spec file only. No code behavior is changed yet.

## 1) Type Matrix

| Source kind | Source type | Source system | Target kind | Target type | Status |
| --- | --- | --- | --- | --- | --- |
| Actor | character | Alternityd100 | Actor | character | In scope |
| Actor | character | Alternityd100 | Actor | npc2 | In scope |
| Actor | npc | Alternityd100 | Actor | npc2 | In scope |
| Actor | starship | Alternityd100 | Actor | starship | In scope |
| Embedded Item | race (species) | Alternityd100 | Embedded Item | race | In scope |
| Embedded Item | class | Alternityd100 | Embedded Item | class | In scope |
| Embedded Item | profession | Alternityd100 | Embedded Item | class | In scope |

## 2) Shared Actor Gate + Header Mapping

| Source path | Target path | Rule |
| --- | --- | --- |
| `_stats.systemId` | n/a (gate) | Process only when value is `Alternityd100`. |
| `name` | `name` | Direct copy. |
| `img` | `img` | Direct copy. |
| `type` | `type` | Set by selected matrix route (character/npc2). |
| `system.details.biography.value` | `system.details.biography.value` | Direct copy, keep HTML/text. |
| `system.details.alignment` | `system.details.alignment` | Direct copy when present. |
| `system.details.species` | `system.details.race` | Copy species label. |
| `system.details.gender` | `system.details.biography.genderPronouns` | Copy as plain text (first pass). |
| `system.currency.*` (if present) | `system.currency.*` | Copy credit/upb if present; default 0. |
| `items[]` | `items[]` | Embedded item conversion via section 5. |

## 3) Ability Score Crosswalk (All Actor Routes)

### 3.1 Key renames

| Alternity key | SFRPG key |
| --- | --- |
| `str` | `str` |
| `dex` | `dex` |
| `con` | `con` |
| `int` | `int` |
| `wil` | `wis` |
| `per` | `cha` |

### 3.2 Base score conversion table (from SF-ACharConv)

1:1 conversion no scaling

### 3.3 Field mapping

| Source path | Target path | Rule |
| --- | --- | --- |
| `system.abilities.<alt>.base` | `system.abilities.<sfrpg>.base` | Convert using table above. |


## 4) Actor Route Field Matrices

## 4.1 Route A: character -> character

| Source path | Target path | Rule |
| --- | --- | --- |
| `type=character` | `type=character` | Direct target route. |
| `system.attributes.stu.value` / `system.attributes.wou.value` / `system.attributes.mor.value` | `flags.sf-alternity.health.*` | Preserve Alternity stun, wound, and mortal tracks without first-pass translation. |
| `system.attributes.speed.*` | `flags.sf-alternity.speed.*` | Preserve the full Alternity speed block without first-pass translation. |
| `system.details.profession.primary` | `flags.alternityd100-importer.source.profession.primary` | Preserve the raw profession reference for later class mapping. |
| `system.details.cl.value` | `flags.alternityd100-importer.source.level` | Preserve the raw level reference without translating it yet. |
| `system.attributes.rp.max` | `flags.alternityd100-importer.source.rp` | Preserve the raw resolve value without translating it yet. |
| `system.attributes.sp.max` | `flags.alternityd100-importer.source.sp` | Preserve the raw stamina points value without translating it yet. |
| `system.skills.*` | `system.skills.*` | Use named skill crosswalk; ranks to ranks, trained state to enabled/trained policy. |

## 4.2 Route B: character -> npc2

| Source path | Target path | Rule |
| --- | --- | --- |
| `type=character` | `type=npc2` | Direct target route. |
| Converted abilities | `system.abilities.*.base` | Same conversion table and key rename as section 3. |
| `system.skills.*` | `system.skills.*` | Use the highest explicit positive mapped Alternity rank plus the target skill's governing SFRPG ability modifier, with a minimum of zero. If no mapped skill has a positive rank, leave the target skill unchanged; visibility alone does not count as a rank. |
| Derived attack/defense summary | `system.attributes.eac.base`, `system.attributes.kac.base` | Compute from imported armor and dex/con modifiers when possible; otherwise default and preserve source values in flags. |
| Derived saves | `system.attributes.fort.base`, `system.attributes.reflex.base`, `system.attributes.will.base` | Derived from mapped abilities + skill/feat modifiers. |
| Derived health | `flags.sf-alternity.health.*` | Preserve Alternity health tracks without collapsing them into npc2 HP during first pass. |
| Level/CR source | `flags.alternityd100-importer.source.level` | Preserve source level/CR references without first-pass translation. |
| Source lore fields | `system.details.biography.value` + npc detail text fields | Preserve text and map obvious keys (environment/organization when parseable). |

## 4.3 Route C: npc -> npc2

| Source path | Target path | Rule |
| --- | --- | --- |
| `type=npc` | `type=npc2` | Direct target route. |
| `system.details.profession.npcQuality` | `flags.sf-alternity.npc.quality` | Preserve quality marker; optionally convert to CR adjustment later. |
| Ability fields | `system.abilities.*.base` | Same conversion policy as section 3. |
| Health tracks `stu/wou/mor` | `flags.sf-alternity.health.*` | Preserve the raw Alternity tracks without first-pass HP translation. |
| Skills | `system.skills.*` | Same NPC2 rank policy as Route B. |

## 5) Embedded Item Matrix

## 5.1 Species: race -> race (requested: species -> species)

SFRPG schema item type is `race`.

| Source path | Target path | Rule |
| --- | --- | --- |
| `item.type=race` | `item.type=race` | Direct map. |
| `item.name` | `item.name` | Direct copy. |
| `item.system.description.value` | `item.system.description.value` | Direct copy. |
| `item.system.type` | `item.system.type` | Normalize capitalization (for example `humanoid` -> `Humanoid` where needed). |
| `item.system.size` | `item.system.size` | Normalize to SFRPG size enum (`medium`, etc). |
| `item.system.modifiers[]` | `item.system.modifiers[]` | Copy and normalize effect keys to SFRPG ids. |
| `item.system.abilities.*` (min/max ranges) | `flags.sf-alternity.species.abilityRanges.*` | Preserve ranges in overlay flags. |
| Parsed ability adjustments from modifiers | `item.system.abilityMods.parts[]` | Materialize explicit species ability mods. |
| `item.system.broadskillpoints` | `flags.sf-alternity.species.maxSkillPointsAdjustment` | Preserve numeric adjustment in overlay flags. |

## 5.2 Class/profession -> class

| Source path | Target path | Rule |
| --- | --- | --- |
| `item.type=class` | `item.type=class` | Direct copy when source class exists. |
| `item.type=profession` | `item.type=class` | Convert profession shell to SFRPG class shape. |
| `item.name` | `item.name` | Direct copy. |
| `item.system.levels` | `item.system.levels` | Copy level when present. |
| `item.system.kas` | `item.system.kas` | Map key ability id (`wil`->`wis`, `per`->`cha`). |
| `item.system.bab/fort/ref/will` | `item.system.bab/fort/ref/will` | Preserve progression labels where compatible. |
| `item.system.skillRanks.value` | `item.system.skillRanks.value` | Copy/normalize numeric value. |
| `item.system.proficiencies.*` | `item.system.proficiencies.*` | Direct map for known keys; unknown keys go to flags. |
| `item.system.spellsKnown`, `item.system.spellsPerDay` | same paths | Preserve arrays where class is caster; trim nulls as needed. |

## 6) Skill Crosswalk (Initial)

| Alternity skill label | SFRPG skill id | Policy |
| --- | --- | --- |
| Athletics / Climb / Jump | `ath` | Aggregate rank contributions into Athletics. |
| Acrobatics | `acr` | Direct map. |
| Stealth | `ste` | Direct map. |
| Awareness / Perception-like | `per` | Direct map by best label match. |
| Interaction / Deception | `dip` / `blu` / `int` | Choose by label; unresolved stays in notes. |
| Armor Operation branches | proficiencies + feat items | Convert to armor proficiency feat grants first. |
| Weapon broad/narrow skills | proficiencies + attack items | Convert to weapon proficiency feats and item proficiency flags. |
| FX / Psionics skills | spells + overlay flags | Convert to `spell` items with `sf-alternity.spells.type` flags. |

## 7) Flags Preservation Matrix

| Source data not native to SFRPG | Target preservation |
| --- | --- |
| `system.attributes.stu/wou/mor` tracks | `flags.sf-alternity.health.*` |
| `system.attributes.speed.*` | `flags.sf-alternity.speed.*` |
| Alternity broad-skill booleans and ids | `flags.sf-alternity.skills.alternityBroad.*` |
| Alternity species ability min/max ranges | `flags.sf-alternity.species.abilityRanges.*` |
| Alternity profession code + original ids | `flags.alternityd100-importer.source.*` |
| Unmapped skill/proficiency/class keys | `flags.alternityd100-importer.unmapped.*` |

## 8) Review Points Before Coding

1. Confirm actor level source of truth for Alternity exports:
   - Prefer embedded class/profession item `system.levels`.
   - Fallback to configured/default level `1` if missing.
2. Confirm first-pass HP/SP/RP formulas for actor import:
   - HP/SP/RP are currently preserved as raw Alternity values on character imports; confirm whether to derive SFRPG values in a later pass.
3. Confirm species target naming in UI/docs:
   - Keep user wording "species" while writing SFRPG item type `race`.
4. Confirm profession->class direct conversion behavior:
   - Use item conversion only or also set actor class references immediately.
5. Confirm whether to import embedded non-requested item types in same pass:
   - weapon/equipment/feat/spell are present in sample actors and likely needed for complete actor import.

## 9) Evidence Files Used For This Draft

- `docs/SFRPG/alt-sf-conv/fvtt-Actor-kroath-+06-bhauXIJ5056HxFMz.json` (Alternity character with embedded items)
- `docs/SFRPG/alt-sf-conv/fvtt-Actor-player-character-3Mc2DYEHkdeYnd1M.json` (Alternity character baseline)
- `docs/SFRPG/alt-sf-conv/fvtt-Actor-supporting-character-(npc)-QMoram4DqTPRhzN5.json` (Alternity npc)
- `docs/SFRPG/alt-sf-conv/fvtt-Actor-player-character-MrRun1n24LZ3ti5p.json` (SFRPG character target reference)
- `docs/SFRPG/alt-sf-conv/fvtt-Actor-non-player-character-U3KFJpNltfwyWQds.json` (SFRPG npc2 target reference)
- `docs/SFRPG/alt-sf-conv/fvtt-Item-species-MIgwCmSCztiUbTRL.json` (Alternity species source)
- `docs/SFRPG/alt-sf-conv/fvtt-Item-species-3jGHfhTiYYEkrQXZ.json` (SFRPG species/race target)
- `docs/SFRPG/alt-sf-conv/fvtt-Item-profession-jNSA4rjBhLQQD4Ta.json` (Alternity profession source)
- `docs/SFRPG/alt-sf-conv/fvtt-Item-class-j3vAmLV5A6k3DP2X.json` (SFRPG class target)
