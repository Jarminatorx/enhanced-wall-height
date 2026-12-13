// panel.js — the shared panel kit (kit/, maintained in its own chat; never
// edited here), under this module's prefix "ewh".
import { MODULE_ID } from "./const.js";
import { createKit } from "./kit/kit.js";

export const kit = createKit({ prefix: "ewh", storeKey: `${MODULE_ID}.panel.collapsed` });
