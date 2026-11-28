"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";

export default function PromoCodeInput() {
  const { applyPromo, promoCode, removePromo } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  async function apply() {
    if (!code.trim()) return;
    const err = await applyPromo(code);
    setError(err ?? "");
    if (!err) setCode("");
  }

  return (
    <div>
      {/* Not a <form>: this sits inside the checkout form, and forms can't be nested */}
      <div className="h-[31px] border border-cookie flex items-center px-4">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Promo Code"
          aria-label="Promo code"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          className="flex-1 bg-transparent outline-none font-serif italic text-sm placeholder:text-cookie/70"
        />
        <button type="button" onClick={apply} className="btn-label text-xs text-choco">
          Apply
        </button>
      </div>
      {error && <p className="text-xs text-red-700 mt-1 font-serif">{error}</p>}
      {promoCode && !error && (
        <p className="text-xs text-choco mt-1 font-serif">
          Code {promoCode} applied.{" "}
          <button type="button" onClick={removePromo} className="underline">
            Remove
          </button>
        </p>
      )}
    </div>
  );
}
