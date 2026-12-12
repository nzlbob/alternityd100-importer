import { AlternityImporterApp } from "./importer-app.js?build=20260401b";
import { AlternityItemImporterApp } from "./item-importer-app.js?build=20260401b";

const MODULE_ID = "alternityd100-importer";
const BUILD_STAMP = "20260401b-console-trace";
const SUPPORTED_SYSTEM_IDS = new Set(["Alternityd100", "sfrpg"]);

console.warn(`[${MODULE_ID}] main.js loaded`, {
  build: BUILD_STAMP,
  href: globalThis.location?.href ?? "unknown"
});

function isSupportedSystem(systemId = game.system?.id) {
  return SUPPORTED_SYSTEM_IDS.has(systemId);
}

function canImportActors() {
  if (!isSupportedSystem()) {
    return false;
  }

  return game.user?.isGM || Actor.canUserCreate(game.user);
}

function canImportItems() {
  if (!isSupportedSystem()) {
    return false;
  }

  return game.user?.isGM || Item.canUserCreate?.(game.user);
}

function openImporter(folderId = null) {
  const app = new AlternityImporterApp({ folderId });
  app.render(true);
}

function openItemImporter(rootFolderName = "Imported Alternity Items") {
  const app = new AlternityItemImporterApp({ rootFolderName });
  app.render(true);
}

Hooks.on("renderActorDirectory", (app, html) => {
  if (!canImportActors()) {
    return;
  }

  const root = html?.[0] ?? html;
  const footer = root?.querySelector?.(".directory-footer");
  if (!footer) {
    return;
  }

  if (footer.querySelector("[data-alternity-importer-button]")) {
    return;
  }

  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("data-alternity-importer-button", "true");
  button.className = "alternity-importer-button";
  button.innerHTML = game.system?.id === "sfrpg"
    ? '<i class="fas fa-file-import"></i> Import Alternity JSON'
    : '<i class="fas fa-file-import"></i> Import Alternity Sheet';
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openImporter(null);
  });

  const createButton = footer.querySelector(".create-entity, .create-document");
  if (createButton) {
    footer.insertBefore(button, createButton);
  } else {
    footer.appendChild(button);
  }
});

Hooks.on("renderItemDirectory", (app, html) => {
  if (!canImportItems()) {
    return;
  }

  const root = html?.[0] ?? html;
  const footer = root?.querySelector?.(".directory-footer");
  if (!footer) {
    return;
  }

  if (footer.querySelector("[data-alternity-item-importer-button]")) {
    return;
  }

  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("data-alternity-item-importer-button", "true");
  button.className = "alternity-importer-button";
  button.innerHTML = '<i class="fas fa-box-open"></i> Import Alternity Items';
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openItemImporter();
  });

  const createButton = footer.querySelector(".create-entity, .create-document");
  if (createButton) {
    footer.insertBefore(button, createButton);
  } else {
    footer.appendChild(button);
  }
});

Hooks.once("ready", () => {
  console.warn(`[${MODULE_ID}] ready hook fired`, {
    build: BUILD_STAMP,
    system: game.system?.id,
    user: game.user?.name
  });
  game.modules.get(MODULE_ID).api = {
    openImporter,
    openItemImporter
  };
});
