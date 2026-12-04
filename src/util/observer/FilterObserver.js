import BufferedStorageObserver from "@emcjs/core/util/observer/data/storage/BufferedStorageObserver.js";
import FilterStorage from "../../savestate/storage/FilterStorage.js";

export default class FilterObserver extends BufferedStorageObserver {

    constructor(key) {
        super(FilterStorage, key);
    }

}
