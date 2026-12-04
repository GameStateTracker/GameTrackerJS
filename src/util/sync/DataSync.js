const BRROADCAST_MESSAGE_NAME = "GameTrackerJS::DataSync::message";

const BRROADCAST_SAVESTATE_NAME = "GameTrackerJS::DataSync::savestate";

const BRROADCAST_LOGIC_NAME = "GameTrackerJS::DataSync::logic";

class DataSync extends EventTarget {

    #syncMessageChannel = new BroadcastChannel(BRROADCAST_MESSAGE_NAME);

    #syncSavestateChannel = new BroadcastChannel(BRROADCAST_SAVESTATE_NAME);

    #syncLogicChannel = new BroadcastChannel(BRROADCAST_LOGIC_NAME);

    constructor() {
        super();
        /* --- */
        this.#syncMessageChannel.addEventListener("message", (event) => {
            console.log("DataSync::message", event);
            const ev = new Event("message");
            ev.data = event.data;
            this.dispatchEvent(ev);
        });
        this.#syncSavestateChannel.addEventListener("message", (event) => {
            console.log("DataSync::savestate", event);
            const ev = new Event("savestate");
            ev.data = event.data;
            this.dispatchEvent(ev);
        });
        this.#syncLogicChannel.addEventListener("message", (event) => {
            console.log("DataSync::logic", event);
            const ev = new Event("logic");
            ev.data = event.data;
            this.dispatchEvent(ev);
        });
    }

    postMessage(msg = {}) {
        this.#syncMessageChannel.postMessage(msg);
    }

    postSavestate(msg = {}) {
        this.#syncSavestateChannel.postMessage(msg);
    }

    postLogic(msg = {}) {
        this.#syncLogicChannel.postMessage(msg);
    }

}

export default new DataSync();
