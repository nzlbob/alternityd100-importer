# Alternity d100 Importer Working Notes

## Purpose

Standalone Foundry module for importing Alternity actor sheets into Alternityd100 actors and items.

Current import sources:
- WAlter XML
- WAlter HTML
- OCR / raw text

Current actor targets:
- Character: stronger support
- Starship: best-effort support from raw text / OCR

## Current Status

The module scaffold exists and is loadable as a separate Foundry addon.

Implemented:
- Actors sidebar footer button: `Import Alternity Sheet`
- Import dialog with format selector, file input, and paste area
- Source auto-detection for XML / HTML / text
- WAlter XML parsing for character data
- WAlter HTML routed through text extraction
- OCR / raw text parsing with heuristic handling
- Character actor creation
- Starship actor creation in conservative best-effort mode
- Compendium-first item matching
- Fallback item creation when no good pack match exists
- Post-import comparison against system-derived values
- Typed actor modifiers for imported variances where practical
- Import warnings stored on actor flags and shown in a summary dialog
- Local `jsconfig.json` for cross-code IntelliSense against Alternity system code

## Files Added

Module root:
- `module.json`
- `jsconfig.json`

Scripts:
- `scripts/main.js`
- `scripts/importer-app.js`
- `scripts/importer-core.js`

UI:
- `templates/importer-dialog.html`
- `styles/importer.css`

## Current Behavior

### Button / UI

`scripts/main.js`
- Injects an importer button into the Actors directory footer.
- Exposes a small API through `game.modules.get("alternityd100-importer").api`.

`scripts/importer-app.js`
- Presents a FormApplication dialog.
- Accepts pasted content or uploaded `.xml`, `.html`, `.htm`, or `.txt`.

### Parsing

`scripts/importer-core.js`
- Detects source format.
- Parses WAlter XML directly.
- Converts HTML to text first, then routes through text parsing.
- Detects starship-like raw text based on compartment / maneuverability patterns.

### Character Import

Imported upstream fields:
- `system.abilities.*.base`
- selected `system.details.*` fields
- biography / imported notes
- embedded race / profession / perk / flaw items
- embedded weapons / armor / equipment items
- skill visibility and skill ranks where mapping is possible

Derived values are not blindly trusted.
The importer creates the actor, allows Alternity rules to recalculate, then compares imported values to calculated values.

### Variance Handling

When imported values differ from system-calculated values, the importer currently creates typed actor modifiers where possible:
- Action check bonus: `effectType = initiative`, `valueAffected = bonus`
- Action check step: `effectType = initiative`, `valueAffected = steps`
- Actions per round: `effectType = actions`
- Durability mismatches: `effectType = hit-points`, `valueAffected = stu|wou|mor`
- Movement mismatches: `effectType = specific-speed`, `valueAffected = walk|run|sprint|easyswim|swim`
- Skill step mismatches: `effectType = skill`, `valueAffected = skillId`

If a clean modifier path is not obvious, the importer emits a warning instead of forcing data into the wrong field.

## Important Design Decision

The importer should write upstream, stable fields first and let the Alternity system derive the rest.

That means:
- abilities should go into `base`
- skills should primarily become `ranks`
- system-calculated values such as action check, movement, resistance, and skill totals should generally not be written directly
- disagreements between imported sheets and calculated values should become modifiers or warnings

This avoids fighting the rules engine and reduces silent breakage when the system recalculates actor data.

## Sample Inputs Used During Development

System repo samples inspected:
- `.docs/ai/import samples/CPL Vasquez.xml`
- `.docs/ai/import samples/CPL Vasquez.html`
- `.docs/ai/import samples/ALAUNDRIL.txt`

Observed characteristics:
- XML is the highest-confidence source and should remain the primary import path.
- HTML is noisy Word output and should be treated as semi-structured text.
- OCR / raw text is inherently lossy and should generate more warnings.

## Known Limitations

1. Character XML import is ahead of HTML and OCR parsing.
2. Starship text import currently creates a usable shell plus components, but detailed starship stats still need refinement.
3. Compendium matching is name-based and heuristic; it is not yet source-aware or user-confirmed.
4. Skill mapping is good for XML by WAlter skill ID, but imported displayed totals may still differ from Alternity calculations for broad-skill edge cases.
5. Some imported features in `SpecialItems` / `SpecialNotes` are only preserved as notes today and are not yet translated into concrete Alternity modifiers or items.
6. The module has static validation from VS Code, but it has not yet been fully exercised through multiple live Foundry import runs.

## Open Questions

1. Should unmatched items ever prompt the user for confirmation, or should import stay fully automatic?
2. Should `SpecialItems` from WAlter be mapped into actor modifiers, feat items, or warning-only output on a case-by-case basis?
3. For starships, should the importer prefer creating a frame item first and deriving actor stats from that, or continue writing a minimal actor shell plus embedded components?
4. Do we want a review journal entry or chat report in addition to actor flags and the import summary dialog?

## Recommended Next Steps

1. Run live imports against `CPL Vasquez.xml` and confirm actor shape, item matches, and generated modifiers.
2. Improve WAlter HTML parsing by mapping specific table regions instead of relying mainly on flattened text.
3. Expand `SpecialItems` handling into concrete modifier translation rules.
4. Tighten starship OCR parsing around frame, durability, resistance, compartments, and weapons.
5. Add optional review output that summarizes matched items, created items, warnings, and applied modifiers.
6. Consider adding a user review step for ambiguous compendium matches.

## Safety / Workflow Notes

Recommended VS Code setup:
- Work in the importer module in its own VS Code window.
- Keep Alternityd100 open in a separate window for reference only.
- Use `jsconfig.json` in the importer module for IntelliSense against `../../systems/Alternityd100/module/**/*.js`.
- Avoid multi-root if it has already caused Git mistakes in this environment.

## Short Changelog

Initial pass completed:
- created standalone module scaffold
- added sidebar import button
- added import dialog
- added XML / HTML / text parse routing
- added actor / item creation path
- added compendium-first matching
- added derived-value comparison and modifier generation
- added local jsconfig for safer single-repo workflow

# fix this
- xml format importer for Ability scores is not importing to actor.system.abilities.con.base
<Abilities><STR Score="12"><Untrained>6</Untrained><ResMod>+1</ResMod></STR><DEX Score="13"><Untrained>6</Untrained><ResMod>+3</ResMod></DEX><CON Score="13"><Untrained>6</Untrained><ResMod>+2</ResMod></CON><INT Score="10"><Untrained>5</Untrained><ResMod>+0</ResMod></INT><WIL Score="8"><Untrained>4</Untrained><ResMod>+0</ResMod></WIL><PER Score="6"><Untrained>3</Untrained><ResMod>-1</ResMod></PER></Abilities>