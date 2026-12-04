import Savestate from "../../savestate/Savestate.js";
import Logic from "../logic/Logic.js";
import DataSync from "./DataSync.js";
import Counter from "../Counter.js";
import WorldListState from "../../state/world/WorldListState.js";
import {
    MSG_TYPE_AREA_CHANGE,
    MSG_TYPE_INIT,
    MSG_TYPE_READY
} from "./consts/DataSyncConsts.js";

const muted = new Counter();

// listen
DataSync.addEventListener("message", (event) => {
    const msg = event.data;
    switch (msg.type) {
        case MSG_TYPE_INIT: {
            handleSync();
        } break;
        case MSG_TYPE_READY: {
            DataSync.postMessage({
                type: MSG_TYPE_AREA_CHANGE,
                area: WorldListState.area
            });
        } break;
        case MSG_TYPE_AREA_CHANGE: {
            WorldListState.area = msg.area;
        } break;
    }
});
DataSync.addEventListener("savestate", (event) => {
    muted.add();
    handleSavestateMessage(event.data);
    muted.sub();
});

// send savestate
Savestate.addEventListener("load", (event) => {
    if (!muted.value) {
        const {data = {}} = event;
        DataSync.postSavestate({
            type: "load",
            data
        });
    }
});
Savestate.addEventListener("change", (event) => {
    if (!muted.value) {
        const {
            category = "", data = {}
        } = event;
        DataSync.postSavestate({
            type: "change",
            category,
            data
        });
    }
});
Savestate.addEventListener("notes", (event) => {
    if (!muted.value) {
        const {value = ""} = event;
        DataSync.postSavestate({
            type: "notes",
            value
        });
    }
});
Savestate.addEventListener("meta", (event) => {
    if (!muted.value) {
        const {
            key, value
        } = event;
        DataSync.postSavestate({
            type: "meta",
            key,
            value
        });
    }
});

// send world area
WorldListState.addEventListener("area", (event) => {
    DataSync.postMessage({
        type: MSG_TYPE_AREA_CHANGE,
        area: event.value
    });
});

// send logic results
Logic.addEventListener("change", (event) => {
    DataSync.postLogic(event.data);
});

DataSync.postMessage({type: MSG_TYPE_READY});

// ---
function handleSync() {
    DataSync.postSavestate({
        type: "init",
        data: Savestate.serialize()
    });
    DataSync.postLogic(Logic.getAll());
}

function handleSavestateMessage(msg) {
    const type = msg.type;
    switch (type) {
        case "load": {
            const {data} = msg;
            if (data != null) {
                Savestate.deserialize(data);
            }
        } break;
        case "change": {
            const {
                category = "", data
            } = msg;
            if (data != null) {
                Savestate.set(category, data);
            }
        } break;
        case "notes": {
            const {value = ""} = msg;
            Savestate.notes = value;
        } break;
        case "meta": {
            const {
                key, value
            } = msg;
            Savestate.setMeta(key, value);
        } break;
    }
}
