Psi import
BasePrice="4" >> item.flags["sf-alternity"].skillPointCost.base
BroadID="500" >> item.img = "modules/sf-alternity/images/actors/psionics/biokinesis.webp"
BroadID="507" >> item.img ="modules/sf-alternity/images/actors/psionics/esp.webp"
BroadID="518" >> item.img ="modules/sf-alternity/images/actors/psionics/telekinesis.webp"
BroadID="525" >> item.img ="modules/sf-alternity/images/actors/psionics/telepathy.webp"
BroadID="537" >> item.img ="modules/sf-alternity/images/actors/psionics/psychoportation.webp"
all >> item.system.level = 1
all >> item.system.ability = "wis"
all >> item.system.actionType = "save"
all >> item.system.save.descriptor = "negate"
all >> item.system.save.type = "will"
all >> item.system.activation.type = "action"


import errors:

foundry.mjs:26732 DataModelValidationError: [ItemSFRPG] validation errors: SchemaField#_validateRecursive
  system: SchemaField#_validateRecursive
    ability: wil is not a valid choice
    at DataModelValidationFailure.asError (foundry.mjs:8359:12)
    at ItemSFRPG.validate (foundry.mjs:14022:59)
    at new DataModel (foundry.mjs:13504:10)
    at new Document (foundry.mjs:14418:1)
    at new BaseItem (foundry.mjs:18665:1)
    at new ClientDocumentMixin (foundry.mjs:35999:7)
    at new Item (foundry.mjs:49056:14)
    at new <anonymous> (item-activation.js:14:52)
    at new <anonymous> (item-capacity.js:3:50)
    at new <anonymous> (item-chat.js:8:46)
onError @ foundry.mjs:26732
#preCreateDocumentArray @ foundry.mjs:80403
await in #preCreateDocumentArray
_createDocuments @ foundry.mjs:80361
create @ foundry.mjs:79982
await in create
createDocuments @ foundry.mjs:14983
importItemSources @ item-importer-core.js?build=20260401b:1607
await in importItemSources
_updateObject @ item-importer-app.js?build=20260401b:85
await in _updateObject
_onSubmit @ foundry.mjs:43555
foundry.mjs:144098 [ItemSFRPG] validation errors: SchemaField#_validateRecursive
  system: SchemaField#_validateRecursive
    ability: wil is not a valid choice 
#fetch @ foundry.mjs:144098
notify @ foundry.mjs:143957
error @ foundry.mjs:143997
onError @ foundry.mjs:26733
#preCreateDocumentArray @ foundry.mjs:80403
await in #preCreateDocumentArray
_createDocuments @ foundry.mjs:80361
create @ foundry.mjs:79982
await in create
createDocuments @ foundry.mjs:14983
importItemSources @ item-importer-core.js?build=20260401b:1607
await in importItemSources
_updateObject @ item-importer-app.js?build=20260401b:85
await in _updateObject
_onSubmit @ foundry.mjs:43555
foundry.mjs:26732 DataModelValidationError: [ItemSFRPG] validation errors: SchemaField#_validateRecursive
  system: SchemaField#_validateRecursive
    ability: wil is not a valid choice
    at DataModelValidationFailure.asError (foundry.mjs:8359:12)
    at ItemSFRPG.validate (foundry.mjs:14022:59)
    at new DataModel (foundry.mjs:13504:10)
    at new Document (foundry.mjs:14418:1)
    at new BaseItem (foundry.mjs:18665:1)
    at new ClientDocumentMixin (foundry.mjs:35999:7)
    at new Item (foundry.mjs:49056:14)
    at new <anonymous> (item-activation.js:14:52)
    at new <anonymous> (item-capacity.js:3:50)
    at new <anonymous> (item-chat.js:8:46)
onError @ foundry.mjs:26732
#preCreateDocumentArray @ foundry.mjs:80403
await in #preCreateDocumentArray
_createDocuments @ foundry.mjs:80361
create @ foundry.mjs:79982
await in create
createDocuments @ foundry.mjs:14983
importItemSources @ item-importer-core.js?build=20260401b:1607
await in importItemSources
_updateObject @ item-importer-app.js?build=20260401b:85
await in _updateObject
_onSubmit @ foundry.mjs:43555
foundry.mjs:144098 [ItemSFRPG] validation errors: SchemaField#_validateRecursive
  system: SchemaField#_validateRecursive
    ability: wil is not a valid choice 
#fetch @ foundry.mjs:144098
notify @ foundry.mjs:143957
error @ foundry.mjs:143997
onError @ foundry.mjs:26733
#preCreateDocumentArray @ foundry.mjs:80403
await in #preCreateDocumentArray
_createDocuments @ foundry.mjs:80361
create @ foundry.mjs:79982
await in create
createDocuments @ foundry.mjs:14983
importItemSources @ item-importer-core.js?build=20260401b:1607
await in importItemSources
_updateObject @ item-importer-app.js?build=20260401b:85
await in _updateObject
_onSubmit @ foundry.mjs:43555
2foundry.mjs:26732 DataModelValidationError: [ItemSFRPG] validation errors: SchemaField#_validateRecursive
  system: SchemaField#_validateRecursive
    ability: wil is not a valid choice
    at DataModelValidationFailure.asError (foundry.mjs:8359:12)
    at ItemSFRPG.validate (foundry.mjs:14022:59)
    at new DataModel (foundry.mjs:13504:10)
    at new Document (foundry.mjs:14418:1)
    at new BaseItem (foundry.mjs:18665:1)
    at new ClientDocumentMixin (foundry.mjs:35999:7)
    at new Item (foundry.mjs:49056:14)
    at new <anonymous> (item-activation.js:14:52)
    at new <anonymous> (item-capacity.js:3:50)
    at new <anonymous> (item-chat.js:8:46)
onError @ foundry.mjs:26732
#preCreateDocumentArray @ foundry.mjs:80403
await in #preCreateDocumentArray
_createDocuments @ foundry.mjs:80361
create @ foundry.mjs:79982
await in create
createDocuments @ foundry.mjs:14983
importItemSources @ item-importer-core.js?build=20260401b:1607
await in importItemSources
_updateObject @ item-importer-app.js?build=20260401b:85
await in _updateObject
_onSubmit @ foundry.mjs:43555
8foundry.mjs:26732 DataModelValidationError: [ItemSFRPG] validation errors: SchemaField#_validateRecursive
  system: SchemaField#_validateRecursive
    ability: per is not a valid choice
    at DataModelValidationFailure.asError (foundry.mjs:8359:12)
    at ItemSFRPG.validate (foundry.mjs:14022:59)
    at new DataModel (foundry.mjs:13504:10)
    at new Document (foundry.mjs:14418:1)
    at new BaseItem (foundry.mjs:18665:1)
    at new ClientDocumentMixin (foundry.mjs:35999:7)
    at new Item (foundry.mjs:49056:14)
    at new <anonymous> (item-activation.js:14:52)
    at new <anonymous> (item-capacity.js:3:50)
    at new <anonymous> (item-chat.js:8:46)
onError @ foundry.mjs:26732
#preCreateDocumentArray @ foundry.mjs:80403
await in #preCreateDocumentArray
_createDocuments @ foundry.mjs:80361
create @ foundry.mjs:79982
await in create
createDocuments @ foundry.mjs:14983
importItemSources @ item-importer-core.js?build=20260401b:1607
await in importItemSources
_updateObject @ item-importer-app.js?build=20260401b:85
await in _updateObject
_onSubmit @ foundry.mjs:43555
foundry.mjs:42682 Foundry VTT | Rendering Dialog
2foundry.mjs:144098 [ItemSFRPG] validation errors: SchemaField#_validateRecursive
  system: SchemaField#_validateRecursive
    ability: wil is not a valid choice 
#fetch @ foundry.mjs:144098
#remove @ foundry.mjs:144114
setTimeout
#fetch @ foundry.mjs:144100
notify @ foundry.mjs:143957
error @ foundry.mjs:143997
onError @ foundry.mjs:26733
#preCreateDocumentArray @ foundry.mjs:80403
await in #preCreateDocumentArray
_createDocuments @ foundry.mjs:80361
create @ foundry.mjs:79982
3foundry.mjs:144098 [ItemSFRPG] validation errors: SchemaField#_validateRecursive
  system: SchemaField#_validateRecursive
    ability: per is not a valid choice 

