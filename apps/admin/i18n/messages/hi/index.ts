import type { Messages } from "../en";
import { actions } from "./actions";
import { auth } from "./auth";
import { categories } from "./categories";
import { colors } from "./colors";
import { common } from "./common";
import { customers } from "./customers";
import { dashboard } from "./dashboard";
import { nav } from "./nav";
import { orders } from "./orders";
import { pos } from "./pos";
import { products } from "./products";
import { sales } from "./sales";
import { settings } from "./settings";
import { sizes } from "./sizes";
import { variants } from "./variants";

/** Hindi texts. Typed as Messages, so a missing or extra key fails the typecheck. */
export const hi: Messages = { common, nav, auth, dashboard, products, categories, colors, sizes, variants, pos, sales, orders, customers, settings, actions };
