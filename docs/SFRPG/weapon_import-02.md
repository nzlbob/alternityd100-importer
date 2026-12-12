
Add these weapon Conversions

SkillID="6" item.system.actionType : rwak, item.system.ability : dex
SkillID="8" item.system.actionType : rwak, item.system.ability : dex
SkillID="9" item.system.actionType : rwak, item.system.ability : dex
SkillID="10" item.system.actionType : rwak, item.system.ability : dex
SkillID="11" item.system.actionType : mwak, item.system.ability : str
SkillID="12" item.system.actionType : mwak, item.system.ability : str
SkillID="13" item.system.actionType : mwak, item.system.ability : str
SkillID="14" item.system.actionType : mwak, item.system.ability : str
SkillID="15" item.system.actionType : mwak, item.system.ability : str
SkillID="16" item.system.actionType : mwak, item.system.ability : str
SkillID="17" item.system.actionType : mwak, item.system.ability : str
SkillID="31" item.system.actionType : rwak, item.system.ability : dex
SkillID="32" item.system.actionType : rwak, item.system.ability : dex
SkillID="33" item.system.actionType : rwak, item.system.ability : dex
SkillID="34" item.system.actionType : rwak, item.system.ability : dex
SkillID="35" item.system.actionType : rwak, item.system.ability : dex
SkillID="36" item.system.actionType : rwak, item.system.ability : dex
SkillID="37" item.system.actionType : rwak, item.system.ability : dex
SkillID="38" item.system.actionType : rwak, item.system.ability : dex

DamageType="LI/" item.system.actionTarget : kac
DamageType="HI/" item.system.actionTarget : kac
DamageType="En/" item.system.actionTarget : eac

damage was missing 
item.system.damage
{
    "parts": [
        {
            "name": "",
            "formula": <HI or En>,
            "types": {
                "acid": false,
                "cold": false,
                "electricity": false,
                "fire": true,
                "sonic": false,
                "bludgeoning": false,
                "piercing": false,
                "slashing": false,
                "radiation": false,
                "nonlethal": false,
                "healing": false
            },
            "group": null,
            "isPrimarySection": true
        }
    ],
    "primaryGroup": null
}