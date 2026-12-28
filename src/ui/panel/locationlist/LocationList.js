import {debounce} from "@emcjs/core/util/Debouncer.js";
import EventMultiTargetManager from "@emcjs/core/util/event/EventMultiTargetManager.js";
import EventTargetManager from "@emcjs/core/util/event/EventTargetManager.js";
import {deepClone} from "@emcjs/core/util/helper/DeepClone.js";
import i18n from "@emcjs/core/util/I18n.js";
import CharacterSearch from "@emcjs/core/util/search/CharacterSearch.js";
import "@emcjs/fe/ui/form/element/input/search/SearchInput.js";
import Panel from "@emcjs/fe/ui/layout/Panel.js";
import BusyIndicatorManager from "@emcjs/fe/util/busy/BusyIndicatorManager.js";
// frameworks
import ElementManager from "@emcjs/fe/util/element/ElementManager.js";
import {getInnerText} from "@emcjs/fe/util/node/ExtractText.js";
import {
    nodeTextComparator,
    sortChildren
} from "@emcjs/fe/util/node/NodeListSort.js";

import WorldResource from "../../../data/resource/WorldResource.js";
import UIRegistry from "../../../registry/UIRegistry.js";
import LocationStateManager from "../../../statemanager/world/location/LocationStateManager.js";
import SettingsObserver from "../../../util/observer/SettingsObserver.js";
import "./components/entries/LocationListLocation.js";

import STYLE from "./LocationList.js.css" assert {type: "css"};
import TPL from "./LocationList.js.html" assert {type: "html"};

const locationistSortedObserver = new SettingsObserver("sort_locationlist_by_access");

const LOCATIONS = WorldResource.get("locations");

class ListEntryElementManager extends ElementManager {

    composer(key, params) {
        const uiReg = UIRegistry.get("locationlist-location");
        if (uiReg != null) {
            return uiReg.create(params.type, key);
        }
    }

}

// TODO use dataview/datalist
export default class LocationList extends Panel {

    #searchEl;

    #elementManager;

    #listEventManager = new EventMultiTargetManager();

    #i18nEventManager = new EventTargetManager(i18n);

    constructor() {
        super();
        this.shadowRoot.append(TPL.generate());
        STYLE.apply(this.shadowRoot);
        /* --- */
        this.#elementManager = new ListEntryElementManager(this);
        /* search */
        this.#searchEl = this.shadowRoot.getElementById("search");
        this.#searchEl.addEventListener("change", () => {
            const all = this.querySelectorAll("[ref]");
            const searchValue = this.#searchEl.value;
            if (searchValue) {
                const regEx = new CharacterSearch(searchValue);
                for (const el of all) {
                    const value = el.dataset.filtervalue ?? getInnerText(el);
                    if (regEx.test(value)) {
                        el.style.display = "";
                    } else {
                        el.style.display = "none";
                    }
                }
            } else {
                for (const el of all) {
                    el.style.display = "";
                }
            }
        });
        /* --- */
        this.#i18nEventManager.set("language", () => {
            this.#sort();
        });
        this.#i18nEventManager.set("translation", () => {
            this.#sort();
        });
        /* --- */
        this.#listEventManager.set("access", () => {
            if (locationistSortedObserver.value) {
                this.#sort();
            }
        });
        /* --- */
        if (locationistSortedObserver.value) {
            this.#elementManager.registerSortFunction(this.#sortByAccessAndNameFunction);
        } else {
            this.#elementManager.registerSortFunction(this.#sortByNameFunction);
        }
        locationistSortedObserver.onChange(() => {
            if (locationistSortedObserver.value) {
                this.#elementManager.registerSortFunction(this.#sortByAccessAndNameFunction);
            } else {
                this.#elementManager.registerSortFunction(this.#sortByNameFunction);
            }
        });
        this.#elementManager.addEventListener("afterrender", () => {
            BusyIndicatorManager.unbusy();
        });
    }

    load() {
        /* init list */
        this.#buildList();
    }

    unload() {
        /* init list */
        this.#elementManager.manage([]);
    }

    #sort = debounce(() => {
        this.#elementManager.sort();
    }, 1000);

    async #buildList() {
        await BusyIndicatorManager.busy();
        const elManagerData = [];
        this.#listEventManager.clearTargets();
        for (const ref in LOCATIONS) {
            const loc = LOCATIONS[ref];
            const state = LocationStateManager.get(ref);
            this.#listEventManager.addTarget(state);
            elManagerData.push({
                key: ref,
                type: loc.type,
                state: state.serialize(),
                access: deepClone(state.access)
            });
        }
        // this.classList.toggle("empty", !hasElements);
        this.#elementManager.manage(elManagerData);
        sortChildren(this);
    }

    #sortByNameFunction(entry0, entry1) {
        const {element: el0} = entry0;
        const {element: el1} = entry1;
        return nodeTextComparator(el0, el1);
    }

    #sortByAccessAndNameFunction(entry0, entry1) {
        const {
            data: data0, element: el0
        } = entry0;
        const {
            data: data1, element: el1
        } = entry1;
        if (data0.access.value.orderValue < data1.access.value.orderValue) {
            return -1;
        }
        if (data0.access.value.orderValue > data1.access.value.orderValue) {
            return 1;
        }
        return nodeTextComparator(el0, el1);
    }

}

Panel.registerReference("locationlist", LocationList);
customElements.define("gt-locationlist", LocationList);
