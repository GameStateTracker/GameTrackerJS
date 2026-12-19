import DateUtil from "@emcjs/core/util/date/DateUtil.js";
import FileSystem from "@emcjs/core/util/file/FileSystem.js";
import {createArchive} from "@emcjs/core/util/zip/Deflate.js";
import "@emcjs/fe/ui/form/button/Button.js";
import ModalDialog from "@emcjs/fe/ui/modal/ModalDialog.js";
import Toast from "@emcjs/fe/util/toast/Toast.js";

import SavestateHandler from "../../../savestate/SavestateHandler.js";
import SavestateManager from "../../../savestate/SavestateManager.js";
import AbstractSavestateModal from "./AbstractSavestateModal.js";

import TPL from "./ManageSavestateModal.js.html" assert {type: "html"};

export default class ManageSavestateModal extends AbstractSavestateModal {

    #savestateListEl;

    #deleteEl;

    #renameEl;

    #importEl;

    #exportEl;

    constructor() {
        super("Manage States");
        // TODO set manage icon
        const els = TPL.generate();
        /* --- */
        const footerEl = this.shadowRoot.getElementById("footer");
        footerEl.append(els);
        /* --- */
        this.#savestateListEl = this.shadowRoot.getElementById("savestate-list");
        this.#savestateListEl.multiple = true;
        this.#deleteEl = this.shadowRoot.getElementById("delete");
        this.#renameEl = this.shadowRoot.getElementById("rename");
        this.#importEl = this.shadowRoot.getElementById("import");
        this.#exportEl = this.shadowRoot.getElementById("export");

        this.#savestateListEl.addEventListener("change", () => {
            const hasSelected = this.#savestateListEl.value.length > 0;
            this.#deleteEl.disabled = !hasSelected;
            this.#renameEl.disabled = !hasSelected;
            this.#exportEl.disabled = !hasSelected;
        });

        // DELETE
        this.#deleteEl.addEventListener("click", async () => {
            const stateNames = this.#savestateListEl.value;
            if (!stateNames) {
                await ModalDialog.alert("No state(s) selected", "Please select a state to delete!");
                return;
            }
            if (!await ModalDialog.confirm("Warning", `Do you really want to delete "${stateNames.join("\", \"")}"? This can not be undone.`)) {
                return;
            }
            for (const stateName of stateNames) {
                await SavestateManager.delete(stateName);
                Toast.info(`State "${stateName}" deleted.`);
            }
            // refresh
            await this.#savestateListEl.refreshList();
            this.#savestateListEl.value = [];
        });

        // RENAME
        this.#renameEl.addEventListener("click", async () => {
            const stateNames = this.#savestateListEl.value;
            if (!stateNames) {
                await ModalDialog.alert("No state selected", "Please select a state to rename!");
                return;
            }
            const newNames = [];
            for (const stateName of stateNames) {
                let newName = "";
                while (!newName) {
                    const name = await ModalDialog.prompt("New state", `Please enter a new name for "${stateName}"!`, stateName);
                    if (name === false || name === stateName) {
                        return;
                    }
                    if (name == "") {
                        await ModalDialog.alert("Warning", "The name can not be empty.");
                        continue;
                    }
                    if (await SavestateManager.exists(name)) {
                        if (!await ModalDialog.confirm("Warning", `The name "${name}" already exists. Do you want to overwrite it?`)) {
                            continue;
                        }
                    }
                    newName = name;
                }
                await SavestateManager.rename(stateName, newName);
                Toast.info(`State "${stateName}" renamed to "${newName}".`);
                newNames.push(newName);
            }

            // refresh
            await this.#savestateListEl.refreshList();
            this.#savestateListEl.value = newNames;
        });

        // IMPORT
        this.#importEl.addEventListener("click", async () => {
            const res = await FileSystem.load(".json");
            if (res == null || res.data == null || res.data.data == null || res.data.name == null) {
                await ModalDialog.alert("Warning", "Did not find any data to import.");
                return;
            }
            let stateName = "";
            while (stateName === "") {
                stateName = await ModalDialog.prompt("Import state", `Please enter a new name for the imported state!`, res.data.name);
                if (stateName === false) {
                    return;
                }
                if (stateName === "") {
                    await ModalDialog.alert("Warning", "The state name can not be empty.");
                }
                if (await SavestateManager.exists(stateName)) {
                    if (!await ModalDialog.confirm("Warning", `The name "${stateName}" already exists. Do you want to overwrite it?`)) {
                        stateName = "";
                    }
                }
            }
            res.data.name = stateName;
            await SavestateManager.importSavestate(res.data);
            Toast.info(`State "${stateName}" imported.`);

            // load
            if (await ModalDialog.confirm("Load imported state?", "Do you want to load the newly imported state?\nUnsafed changes will be lost!")) {
                await SavestateHandler.load(stateName);
                Toast.info(`State "${stateName}" loaded.`);
                this.dispatchEvent(new Event("submit"));
                this.close();
                return;
            }

            // refresh
            await this.#savestateListEl.refreshList();
        });

        // EXPORT
        this.#exportEl.addEventListener("click", async () => {
            const stateNames = this.#savestateListEl.value;
            if (!stateNames) {
                await ModalDialog.alert("No state selected", "Please select a state to export!");
                return;
            }
            if (stateNames.length === 1) {
                await this.#exportSavestate(stateNames[0]);
            } else {
                await this.#exportZippedSavestates(stateNames);
            }
        });
    }

    async #exportSavestate(stateName) {
        const data = await SavestateManager.exportSavestate(stateName);
        const date = DateUtil.format(new Date(data.timestamp || 0), "YMDhms");
        const fileName = `track-oot-state.${stateName.replace(/\//g, "_")}.${date}.json`;
        FileSystem.save(JSON.stringify(data, null, 4), fileName);
    }

    async #exportZippedSavestates(stateNames) {
        const files = [];
        for (const stateName of stateNames) {
            const data = await SavestateManager.exportSavestate(stateName);
            const date = DateUtil.format(new Date(data.timestamp || 0), "YMDhms");
            const fileName = `track-oot-state.${stateName.replace(/\//g, "_")}.${date}.json`;
            files.push(new File([JSON.stringify(data, null, 4)], fileName));
        }
        const archive = await createArchive(files);
        const archiveDate = DateUtil.format(new Date(), "YMDhms");
        FileSystem.save(archive, `track-oot-states.${archiveDate}.zip`);
    }

    async show(activeState) {
        const stateExists = await SavestateManager.exists(activeState);
        this.#deleteEl.disabled = !stateExists;
        this.#renameEl.disabled = !stateExists;
        this.#exportEl.disabled = !stateExists;
        await super.show(activeState);
    }

    initialFocus() {
        this.#savestateListEl.focus();
    }

}

customElements.define("gt-modal-savestate-manage", ManageSavestateModal);
