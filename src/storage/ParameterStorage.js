import BufferedIDBProxyStorage from "@emcjs/fe/data/storage/buffered/BufferedIDBProxyStorage.js";

class AppParameterStorage extends BufferedIDBProxyStorage {

    constructor() {
        super("parameter");
    }

}

const ParameterStorage = new AppParameterStorage();
await ParameterStorage.awaitLoaded();

export default ParameterStorage;
