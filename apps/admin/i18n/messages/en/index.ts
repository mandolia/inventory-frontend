import { actions } from "./actions";
import { auth } from "./auth";
import { categories } from "./categories";
import { common } from "./common";
import { dashboard } from "./dashboard";
import { nav } from "./nav";
import { pos } from "./pos";
import { products } from "./products";
import { sales } from "./sales";
import { settings } from "./settings";

/** English texts: the reference every other language must match (enforced by the Messages type). */
export const en = { common, nav, auth, dashboard, products, categories, pos, sales, settings, actions };

export type Messages = typeof en;
