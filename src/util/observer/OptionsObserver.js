import BufferedStorageObserver from "@emcjs/core/util/observer/data/storage/BufferedStorageObserver.js";
import OptionsStorage from "../../savestate/storage/OptionsStorage.js";

export default class OptionsObserver extends BufferedStorageObserver {

    constructor(key) {
        super(OptionsStorage, key);
    }

}
