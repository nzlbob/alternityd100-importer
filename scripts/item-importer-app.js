import { importItemSources } from "./item-importer-core.js?build=20260401b";

const MODULE_ID = "alternityd100-importer";

export class AlternityItemImporterApp extends FormApplication {
  constructor(options = {}) {
    super({}, options);
    this.rootFolderName = options.rootFolderName || "Imported Alternity Items";
  }

  get isSfrpgImport() {
    return game.system?.id === "sfrpg";
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "alternity-item-importer-app",
      classes: ["alternityd100", "alternity-importer-app"],
      title: "Import Alternity Items",
      template: `modules/${MODULE_ID}/templates/item-importer-dialog.html`,
      width: 720,
      height: "auto",
      closeOnSubmit: false,
      submitOnChange: false,
      resizable: true
    });
  }

  getData() {
    const isSfrpgImport = this.isSfrpgImport;
    return {
      rootFolderName: this.rootFolderName,
      isSfrpgImport,
      hintText: isSfrpgImport
        ? "Select one or more Alternity item XML files, or Alternity Foundry JSON exports for starship items. JSON mode creates new SFRPG starship items from compatible Alternity exports."
        : "Select one or more Alternity item XML files. The importer creates Foundry items in a root import folder and sorts them by progress level.",
      fileAccept: isSfrpgImport
        ? ".xml,.json,text/xml,application/json"
        : ".xml,text/xml",
      sourcePlaceholder: isSfrpgImport
        ? "Paste a single item XML document or Alternity item JSON document here."
        : "Paste a single item XML document here.",
      sourceLabel: isSfrpgImport
        ? "Paste one XML or JSON source"
        : "Paste one XML source",
      formats: [
        { value: "xml", label: "Alternity Item XML" },
        ...(isSfrpgImport ? [{ value: "alternity-starship-json", label: "Alternity Foundry JSON (Starship Items -> SFRPG)" }] : [])
      ]
    };
  }

  activateListeners(html) {
    super.activateListeners(html);

    const root = html?.[0] ?? html;
    const fileInput = root.querySelector("input[name='sourceFiles']");
    const fileLabel = root.querySelector("[data-file-label]");
    if (fileInput && fileLabel) {
      fileInput.addEventListener("change", () => {
        const fileCount = fileInput.files?.length ?? 0;
        if (!fileCount) {
          fileLabel.textContent = "No files selected";
          return;
        }

        fileLabel.textContent = fileCount === 1 ? fileInput.files[0].name : `${fileCount} files selected`;
      });
    }
  }

  async _updateObject(_event, formData) {
    const expanded = foundry.utils.expandObject(formData);
    if (expanded.format === "alternity-starship-json" && !this.isSfrpgImport) {
      ui.notifications.error("Alternity starship JSON item import is only available when the active game system is SFRPG.");
      return;
    }

    const form = this.form;
    const sourceField = form?.querySelector("textarea[name='source']");
    const fileField = form?.querySelector("input[name='sourceFiles']");
    const submitButton = form?.querySelector("button[type='submit']");

    const files = Array.from(fileField?.files ?? []);
    const sources = [];

    for (const file of files) {
      sources.push({
        name: file.name,
        rawText: await file.text()
      });
    }

    const pastedSource = String(sourceField?.value ?? "").trim();
    if (!sources.length && pastedSource) {
      sources.push({
        name: expanded.format === "alternity-starship-json" ? "pasted.json" : "pasted.xml",
        rawText: pastedSource
      });
    }

    if (!sources.length) {
      ui.notifications.error(
        expanded.format === "alternity-starship-json"
          ? "Choose one or more JSON files, or paste Alternity JSON into the dialog."
          : "Choose one or more XML files, or paste XML into the dialog."
      );
      return;
    }

    try {
      if (submitButton) {
        submitButton.disabled = true;
      }

      const result = await importItemSources(sources, {
        rootFolderName: expanded.rootFolderName || this.rootFolderName,
        format: expanded.format || "xml"
      });

      ui.notifications.info(`Imported ${result.items.length} item${result.items.length === 1 ? "" : "s"}.`);
      this.close();
    } catch (error) {
      console.error(error);
      ui.notifications.error(error.message || "Item import failed.");
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  }
}