import {createMixin} from "@emcjs/core/mixin/Mixin.js";
// import FONT_STYLE from "../../_style/icons/GameTrackerJS-Icons-font.css" assert {type: "css"};
import CODE_STYLE from "../../_style/icons/GameTrackerJS-Icons-codes.css" assert {type: "css"};

// TODO find a way to make the font import work
export default createMixin((superclass) => class IconStyleMixin extends superclass {

    constructor(...args) {
        super(...args);
        /* --- */
        // FONT_STYLE.apply(this.shadowRoot);
        CODE_STYLE.apply(this.shadowRoot);
    }

});
