import {createMixin} from "@emcjs/core/mixin/Mixin.js";
import AccessStateEnum from "../../enum/AccessStateEnum.js";
import FilterObserver from "../../util/observer/FilterObserver.js";

const showDoneObserver = new FilterObserver("show_done");
const showAvailableObserver = new FilterObserver("show_available");
const showPossibleObserver = new FilterObserver("show_possible");
const showUnavailableObserver = new FilterObserver("show_unavailable");

export default createMixin((superclass) => class StateAccessFilterMixin extends superclass {

    constructor(ref, props = {}) {
        super(ref, props);

        showDoneObserver.onChange(() => {
            this.dispatchEvent(new Event("access_filter_change"));
        });
        showAvailableObserver.onChange(() => {
            this.dispatchEvent(new Event("access_filter_change"));
        });
        showPossibleObserver.onChange(() => {
            this.dispatchEvent(new Event("access_filter_change"));
        });
        showUnavailableObserver.onChange(() => {
            this.dispatchEvent(new Event("access_filter_change"));
        });
    }

    isExcludedByAccessFilter(access) {
        switch (access.value) {
            case AccessStateEnum.OPENED: {
                return showDoneObserver.value === "false";
            }
            case AccessStateEnum.AVAILABLE: {
                return showAvailableObserver.value === "false";
            }
            case AccessStateEnum.POSSIBLE: {
                return showPossibleObserver.value === "false";
            }
            case AccessStateEnum.UNAVAILABLE: {
                return showUnavailableObserver.value === "false";
            }
        }
        return false;
    }

});
