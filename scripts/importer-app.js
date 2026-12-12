import { importSourceText } from "./importer-core.js?build=20260401b";

const MODULE_ID = "alternityd100-importer";

export class AlternityImporterApp extends FormApplication {
  constructor(options = {}) {
    super({}, options);
    this.folderId = options.folderId ?? null;
  }

  get isSfrpgImport() {
    return game.system?.id === "sfrpg";
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "alternity-importer-app",
      classes: ["alternityd100", "alternity-importer-app"],
      title: "Import Alternity Content",
      template: `modules/${MODULE_ID}/templates/importer-dialog.html`,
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
      folderId: this.folderId,
      isSfrpgImport,
      hintText: isSfrpgImport
        ? "Import an Alternityd100 Foundry JSON export into the current SFRPG world as a character, npc2, or starship. Starship imports exclude crew assignments."
        : "Paste a WAlter XML export, WAlter HTML export, or OCR/raw text, or choose a Walter AHL/AHF legacy file. The importer creates Alternityd100 actors, searches compendiums and module XML catalogs for item matches, and adds modifiers when imported derived values differ from system calculations.",
      fileAccept: isSfrpgImport
        ? ".json,.xml,.html,.htm,.txt,.ahf,.ahl,.ahv,application/json,text/xml,text/html,text/plain"
        : ".xml,.html,.htm,.txt,.ahf,.ahl,.ahv,text/xml,text/html,text/plain",
      sourcePlaceholder: isSfrpgImport
        ? "Paste Alternityd100 Foundry JSON, XML, HTML, or OCR text here."
        : "Paste XML, HTML, or OCR text here.",
      formats: [
        { value: "auto", label: "Auto-detect" },
        ...(isSfrpgImport ? [{ value: "json", label: "Foundry JSON (Alternityd100 export)" }] : []),
        { value: "xml", label: "WAlter XML" },
        { value: "html", label: "WAlter HTML" },
        { value: "legacy", label: "Walter AHL/AHF" },
        { value: "text", label: "Raw text / OCR" }
      ]
    };
  }

  activateListeners(html) {
    super.activateListeners(html);

    const root = html?.[0] ?? html;
    const fileInput = root.querySelector("input[name='sourceFile']");
    const fileLabel = root.querySelector("[data-file-label]");

    if (fileInput && fileLabel) {
      fileInput.addEventListener("change", () => {
        const file = fileInput.files?.[0];
        fileLabel.textContent = file ? file.name : "No file selected";
      });
    }
  }

  async _updateObject(_event, formData) {
    const expanded = foundry.utils.expandObject(formData);
    const form = this.form;
    const sourceField = form?.querySelector("textarea[name='source']");
    const fileField = form?.querySelector("input[name='sourceFile']");
    const submitButton = form?.querySelector("button[type='submit']");

    const file = fileField?.files?.[0] ?? null;
    const fileName = String(file?.name ?? "");
    const fileExtension = fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";
    const useBinarySource = Boolean(file && (expanded.format === "legacy" || ["ahf", "ahl", "ahv"].includes(fileExtension)));
    const rawSource = file
      ? (useBinarySource ? await file.arrayBuffer() : await file.text())
      : String(sourceField?.value ?? "");

    if (!file && expanded.format === "legacy") {
      throw new Error("Walter AHL/AHF imports require a file selection.");
    }

    try {
      if (submitButton) {
        submitButton.disabled = true;
      }

      const result = await importSourceText(rawSource, {
        format: expanded.format,
        folderId: this.folderId,
        sourceFileName: fileName,
        sfrpgActorType: expanded.sfrpgActorType || "character",
        actorType: expanded.sfrpgActorType || "character"
      });

      ui.notifications.info(`Imported ${result.actor.name}.`);
      this.close();
    } catch (error) {
      console.error(error);
      ui.notifications.error(error.message || "Import failed.");
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  }
}
