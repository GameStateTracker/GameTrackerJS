// frameworks
import HTMLTemplate from "@emcjs/fe/util/template/HTMLTemplate.js";

import WorldListSubList from "./SubList.js";
import "../../../../BadgeAccess.js";

const TPL = new HTMLTemplate(`
<gt-badge-access id="badge"></gt-badge-access>
`);

function applyElements(target) {
    const textEl = target.getElementById("text");
    const tpl = TPL.generate();
    /* badge */
    const badgeEl = tpl.getElementById("badge");
    textEl.insertAdjacentElement("afterend", badgeEl);
}

export default class WorldListSubListElement extends WorldListSubList {

    constructor() {
        super();
        applyElements(this.shadowRoot);
    }

    applyDefaultValues() {
        super.applyDefaultValues();
        /* badge */
        const badgeEl = this.shadowRoot.getElementById("badge");
        if (badgeEl != null) {
            badgeEl.typeIcon = null;
            badgeEl.setFilterData();
        }
    }

    applyStateValues(state) {
        super.applyStateValues(state);
        /* badge */
        const badgeEl = this.shadowRoot.getElementById("badge");
        if (badgeEl != null) {
            badgeEl.typeIcon = state.props.icon;
            badgeEl.setFilterData(state.props.filter);
        }
    }

    applyAccess(value = "unavailable", data = {}) {
        super.applyAccess(value, data);
        /* badge */
        const badgeEl = this.shadowRoot.getElementById("badge");
        if (badgeEl != null) {
            badgeEl.access = value;
            badgeEl.available = data.reachable ?? 0;
            badgeEl.unopened = data.unopened ?? 0;
        }
    }

}
