"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";

export default function PromoCodeInput() {
  const { applyPromo, promoCode } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!code.trim()) return;
          if (applyPromo(code)) {
            setError("");
            setCode("");
          } else {
            setError("That code isn't valid.");
          }
        }}
        className="h-[31px] border border-cookie flex items-center px-4"
      >
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Promo Code"
          className="flex-1 bg-transparent outline-none font-serif italic text-sm placeholder:text-cookie/70"
        />
        <button type="submit" className="btn-label text-xs text-choco">
          Apply
        </button>
      </form>
      {error && <p className="text-xs text-red-700 mt-1 font-serif">{error}</p>}
      {promoCode && !error && (
        <p className="text-xs text-choco mt-1 font-serif">Code {promoCode} applied.</p>
      )}
    </div>
  );
}
