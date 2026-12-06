// frameworks
import HTMLTemplate from "@emcjs/fe/util/template/HTMLTemplate.js";
import CSSTemplate from "@emcjs/fe/util/template/CSSTemplate.js";
import {mix} from "@emcjs/core/mixin/Mixin.js";
import "@emcjs/fe/ui/icon/LabeledIcon.js";

import UIRegistry from "../../../../../registry/UIRegistry.js";
import WorldListElement from "../abstract/Element.js";
import AccessTextMarkerMixin from "../mixin/AccessTextMarkerMixin.js";
import LocationContextMenu from "../../../../ctxmenu/LocationContextMenu.js";
import ItemPickerContextMenu from "../../../../ctxmenu/ItemPickerContextMenu.js";
import {resolveItemIcon} from "../../../../../util/helper/ItemHelper.js";

const TPL = new HTMLTemplate(`
<emc-labeledicon id="item" halign="end" valign="end"></emc-labeledicon>
`);

const STYLE = new CSSTemplate(`
:host {
    --default-badge-image: var(--gt-icon--entry-type-location, url("../../../../../_images/entry-type-location.png"));
}
#item {
    width: 32px;
    height: 32px;
    margin-left: 5px;
    font-size: 0.7em;
}
`, import.meta.url);

function applyElements(target) {
    const textEl = target.getElementById("text");
    const tpl = TPL.generate();
    const itemEl = tpl.getElementById("item");
    textEl.insertAdjacentElement("afterend", itemEl);
}

const BaseClass = mix(WorldListElement).with(AccessTextMarkerMixin);

export default class WorldListLocation extends BaseClass {

    constructor() {
        super();
        applyElements(this.shadowRoot);
        STYLE.apply(this.shadowRoot);
        /* badge */
        const badgeEl = this.shadowRoot.getElementById("badge");
        badgeEl.hideValues = true;
        /* state handler */
        this.registerStateHandler("item", () => {
            const state = this.getState();
            this.applyItem(state?.itemData);
        });
        /* context menu */
        this.setDefaultContextMenu(LocationContextMenu);
        this.addDefaultContextMenuHandler("check", () => {
            const state = this.getState();
            if (state != null) {
                state.value = true;
            }
        });
        this.addDefaultContextMenuHandler("uncheck", () => {
            const state = this.getState();
            if (state != null) {
                state.value = false;
            }
        });
        this.addDefaultContextMenuHandler("associate", (event) => {
            this.showContextMenu("itempicker", event, "pickable");
        });
        this.addDefaultContextMenuHandler("disassociate", () => {
            const state = this.getState();
            if (state != null) {
                state.item = "";
            }
        });
        /* context menu - item picker */
        this.setContextMenu("itempicker", ItemPickerContextMenu);
        this.addContextMenuHandler("itempicker", "pick", (event) => {
            const state = this.getState();
            if (state != null) {
                state.item = event.item;
            }
        });
    }

    clickHandler(/* event */) {
        const state = this.getState();
        if (state != null) {
            state.value = !state.value;
        }
    }

    applyDefaultValues() {
        super.applyDefaultValues();
        this.applyItem();
    }

    applyStateValues(state) {
        super.applyStateValues(state);
        this.applyItem(state.itemData);
    }

    applyItem(itemData) {
        const itemEl = this.shadowRoot.getElementById("item");
        if (itemEl != null) {
            if (itemData != null) {
                itemEl.src = resolveItemIcon(itemData?.icon);
                itemEl.text = itemData?.label ?? "";
            } else {
                itemEl.src = "";
                itemEl.text = "";
            }
        }
    }

    get type() {
        return "Location";
    }

}

customElements.define("gt-worldlist-location", WorldListLocation);
UIRegistry.set("worldlist-location", new UIRegistry(WorldListLocation));
