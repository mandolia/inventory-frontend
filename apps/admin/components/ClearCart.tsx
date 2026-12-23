"use client";

import { useEffect } from "react";
import { clearCart } from "@/lib/posCart";

/** Empties the billing desk's bill once its sale is saved (rendered on the new bill's page). */
export default function ClearCart() {
  useEffect(() => clearCart(), []);
  return null;
}
