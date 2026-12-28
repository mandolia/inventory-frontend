import type { Messages } from "../en";
import { actions } from "./actions";
import { auth } from "./auth";
import { categories } from "./categories";
import { colors } from "./colors";
import { common } from "./common";
import { dashboard } from "./dashboard";
import { nav } from "./nav";
import { pos } from "./pos";
import { products } from "./products";
import { sales } from "./sales";
import { settings } from "./settings";

/** Hindi texts. Typed as Messages, so a missing or extra key fails the typecheck. */
export const hi: Messages = { common, nav, auth, dashboard, products, categories, colors, pos, sales, settings, actions };
