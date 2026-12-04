import BufferedStorageObserver from "@emcjs/core/util/observer/data/storage/BufferedStorageObserver.js";
import SettingsStorage from "../../storage/SettingsStorage.js";

export default class SettingsObserver extends BufferedStorageObserver {

    constructor(key) {
        super(SettingsStorage, key);
    }

}
