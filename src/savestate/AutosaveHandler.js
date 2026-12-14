import DateUtil from "@emcjs/core/util/date/DateUtil.js";
// frameworks
import {debounce} from "@emcjs/core/util/Debouncer.js";
import IDBStorage from "@emcjs/fe/data/storage/IDBStorage.js";

import VersionData from "../data/VersionData.js";
import SettingsObserver from "../util/observer/SettingsObserver.js";
import Savestate from "./Savestate.js";
import SavestateHandler from "./SavestateHandler.js";

const autosaveTimeObserver = new SettingsObserver("autosave_time");
const autosaveAmountObserver = new SettingsObserver("autosave_amount");

const STORAGE = new IDBStorage("savestates");

let autosaveTimeTrigger = false;
let autosaveDirtyTrigger = SavestateHandler.isDirty();
let lastAutoSave = new Date();
let autosaveTimeout = null;

function sortStates(a, b) {
    return b.timestamp - a.timestamp;
}

const registerAutosaveTimer = debounce(() => {
    autosaveTimeTrigger = false;
    if (autosaveTimeout != null) {
        clearTimeout(autosaveTimeout);
        autosaveTimeout = null;
    }
    if (autosaveTimeObserver.value > 0 && autosaveAmountObserver.value > 0) {
        const autosaveTime = autosaveTimeObserver.value * 60000;
        const remainingTime =  autosaveTime - (new Date() - lastAutoSave);
        autosaveTimeout = setTimeout(() => {
            autosaveTimeout = null;
            autosaveTimeTrigger = true;
            autosave();
        }, remainingTime);
    }
});

async function removeOverflowAutosaves() {
    const saves = await STORAGE.getAll();
    const entries = Object.entries(saves);
    const stateStats = [];
    for (const [key, value] of entries) {
        if (value.autosave) {
            stateStats.push({
                key,
                timestamp: value.timestamp
            });
        }
    }
    stateStats.sort(sortStates);
    while (stateStats.length > 0 && stateStats.length >= autosaveAmountObserver.value) {
        const {key} = stateStats.pop();
        await STORAGE.delete(key);
    }
}

async function autosave() {
    if (autosaveTimeTrigger && autosaveDirtyTrigger) {
        lastAutoSave = new Date();
        autosaveDirtyTrigger = false;
        autosaveTimeTrigger = false;
        /* -- */
        const tmp = Object.assign({}, Savestate.serialize());
        tmp.timestamp = lastAutoSave;
        tmp.autosave = true;
        tmp["_meta"] = {
            app: VersionData.versionString,
            browser: VersionData.browserData
        };
        await STORAGE.set(`${DateUtil.format(lastAutoSave, "YMDhms")}_${tmp.name}`, tmp);
        await removeOverflowAutosaves();
        /* -- */
        registerAutosaveTimer();
    }
}

autosaveTimeObserver.onChange(() => {
    registerAutosaveTimer();
});
autosaveAmountObserver.onChange(() => {
    registerAutosaveTimer();
});
SavestateHandler.addEventListener("load", () => {
    lastAutoSave = new Date();
    autosaveDirtyTrigger = false;
    registerAutosaveTimer();
});
SavestateHandler.addEventListener("dirty", (event) => {
    autosaveDirtyTrigger = event.value;
    autosave();
});

registerAutosaveTimer();
