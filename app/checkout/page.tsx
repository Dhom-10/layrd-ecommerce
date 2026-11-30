"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PiAppleLogo, PiArrowRight, PiCreditCard, PiMapPin, PiStorefront } from "react-icons/pi";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import PageBanner from "@/app/components/PageBanner";
import PromoCodeInput from "@/app/components/PromoCodeInput";
import { unitPrice } from "@/lib/pricing";
import { useStoreSettings } from "@/lib/useStoreSettings";
import { supabase } from "@/lib/supabase";
import { friendlyError } from "@/lib/mappers";

type Payment = "card" | "apple" | "google";

const emptyForm = {
  email: "",
  phone: "",
  fullName: "",
  street: "",
  city: "",
  province: "",
  zip: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotal, getDiscount, clearCart, promoCode } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [delivery, setDelivery] = useState<"delivery" | "pickup">("delivery");
  const [payment, setPayment] = useState<Payment>("card");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { user } = useAuth();
  const settings = useStoreSettings();

  // Pre-fill details for signed-in customers
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- fill once the saved user loads */
    if (user) {
      setForm((f) => ({
        ...f,
        email: f.email || user.email,
        phone: f.phone || user.phone,
        fullName: f.fullName || user.name,
        street: f.street || user.address,
      }));
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [user]);

  const subtotal = getTotal();
  const discount = getDiscount();
  // Same rules as place_order in the database: free pickup, free delivery over $75
  const shipping = delivery === "delivery" && items.length > 0 && subtotal < settings.free_delivery_over ? settings.delivery_fee : 0;
  const tax = (subtotal - discount) * settings.tax_rate;
  const total = subtotal - discount + shipping + tax;

  const set = (key: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function validate() {
    const e: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email";
    if (form.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a valid phone number";
    if (!form.fullName.trim()) e.fullName = "Required";
    if (delivery === "delivery") {
      if (!form.street.trim()) e.street = "Required";
      if (!form.city.trim()) e.city = "Required";
      if (!form.province.trim()) e.province = "Required";
      if (!/^[A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d$/.test(form.zip.trim())) e.zip = "e.g. T3K 2H5";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0 || !validate() || submitting) return;
    setSubmitting(true);
    setServerError("");

    // 1) The database checks stock, prices and the promo code, then creates the order
    const { data, error } = await supabase.rpc("place_order", {
      p_customer: {
        name: form.fullName,
        email: form.email,
        phone: form.phone,
        address: delivery === "delivery" ? form.street : null,
        city: form.city,
        province: form.province,
        postalCode: form.zip,
      },
      p_items: items.map((i) => ({ productId: i.product.productID, quantity: i.quantity, size: i.variant ?? "" })),
      p_delivery: delivery,
      p_coupon: promoCode,
    });
    if (error || !data) {
      setSubmitting(false);
      return setServerError(friendlyError(error));
    }

    // 2) Payment: Stripe Checkout (or a test payment when Stripe isn't set up)
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: data.id, token: data.token, method: payment }),
    });
    const body = await res.json().catch(() => ({}));
    clearCart();
    if (!res.ok || !body.url) {
      router.push(`/order-confirmation?id=${data.id}&token=${data.token}&cancelled=1`);
      return;
    }
    window.location.href = body.url;
  }

  if (items.length === 0) {
    return (
      <>
        <Header />
        <PageBanner parent={{ label: "YOUR CART", href: "/cart" }} title="CHECKOUT" />
        <main className="flex-1 text-center py-24">
          <p className="heading-italic text-2xl">Your cart is empty.</p>
          <Link href="/products" className="underline mt-4 inline-block font-serif italic text-lg">
            Browse our treats
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <PageBanner parent={{ label: "YOUR CART", href: "/cart" }} title="CHECKOUT" />

      <form onSubmit={placeOrder} noValidate className="flex-1 px-5 md:px-12 lg:px-[107px] pt-8 md:pt-[70px] pb-16 md:pb-[150px] flex flex-col lg:flex-row gap-10 justify-between items-start">
        <div className="w-full lg:w-[760px]">
          {/* Customer information */}
          <SectionTitle>Customer Information</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Email Address" placeholder="janedoe@email.com" value={form.email} onChange={set("email")} error={errors.email} type="email" />
            <Field label="Phone Number" placeholder="+1 (123) 456-7890" value={form.phone} onChange={set("phone")} error={errors.phone} type="tel" />
          </div>

          {/* Delivery method */}
          <SectionTitle className="mt-12">Delivery Method</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:flex sm:justify-center sm:gap-[70px]">
            <MethodCard active={delivery === "delivery"} onClick={() => setDelivery("delivery")}>
              <PiMapPin className="text-2xl" />
              <span className="btn-label text-sm mt-3">Ship to address</span>
              <span className="btn-label text-[10px] mt-2">
                Powered by <span className="text-[#eb1700] normal-case tracking-normal text-sm font-bold">DoorDash</span>
              </span>
            </MethodCard>
            <MethodCard active={delivery === "pickup"} onClick={() => setDelivery("pickup")}>
              <PiStorefront className="text-2xl" />
              <span className="btn-label text-sm mt-3">Pickup</span>
              <span className="btn-label text-[11px] mt-2">Pickup at {settings.pickup_address.split(",")[0]}</span>
            </MethodCard>
          </div>

          {/* Delivery information */}
          <SectionTitle className="mt-12">{delivery === "delivery" ? "Delivery Information" : "Pickup Information"}</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Full Name" placeholder="Jane Doe" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
            {delivery === "delivery" && (
              <Field label="Street Address" placeholder="456, Example Ave, SE" value={form.street} onChange={set("street")} error={errors.street} />
            )}
          </div>
          {delivery === "delivery" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-10 mt-6">
              <Field label="City" placeholder="Calgary" value={form.city} onChange={set("city")} error={errors.city} />
              <Field label="Province" placeholder="AB" value={form.province} onChange={set("province")} error={errors.province} />
              <Field label="Zip Code" placeholder="T3K 2H5" value={form.zip} onChange={set("zip")} error={errors.zip} />
            </div>
          )}

          {/* Payment details */}
          <SectionTitle className="mt-12">Payment Details</SectionTitle>
          <div className="space-y-4">
            <div
              className={`border p-5 cursor-pointer ${payment === "card" ? "border-black border-2" : "border-black/60"}`}
              onClick={() => setPayment("card")}
            >
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-3 md:gap-4 btn-label text-sm md:text-base">
                  <PiCreditCard className="text-2xl" /> Credit/ Debit Card
                </span>
                <span className="flex gap-3">
                  <Badge className="text-[#1a1f71] italic font-bold">VISA</Badge>
                  <Badge>
                    <span className="flex">
                      <span className="size-3 rounded-full bg-[#eb001b]" />
                      <span className="size-3 rounded-full bg-[#f79e1b] -ml-1.5 opacity-90" />
                    </span>
                  </Badge>
                </span>
              </div>
              {payment === "card" && (
                <p className="font-serif text-sm mt-5">
                  You&apos;ll enter your card on Stripe&apos;s secure page after you place the order. We never see or store
                  your card number.
                </p>
              )}
            </div>
            <WalletOption label="Apple Pay" active={payment === "apple"} onClick={() => setPayment("apple")} badge={<span className="font-semibold inline-flex items-center gap-0.5"><PiAppleLogo /> Pay</span>} />
            <WalletOption label="Google Pay" active={payment === "google"} onClick={() => setPayment("google")} badge={<span className="font-semibold"><span className="text-[#4285f4]">G</span> Pay</span>} />
            {payment !== "card" && (
              <p className="font-serif text-sm">
                After you place the order, tap the {payment === "apple" ? "Apple Pay" : "Google Pay"} button at the top of
                Stripe&apos;s secure payment page. It appears on devices and browsers that support{" "}
                {payment === "apple" ? "Apple Pay (Safari on iPhone, iPad or Mac)" : "Google Pay (Chrome or Android)"}; otherwise you can pay by card there.
              </p>
            )}
          </div>
        </div>

        {/* Order summary */}
        <aside className="w-full lg:w-[380px] lg:sticky lg:top-6 border border-black/40 border-t-[5px] border-t-choco px-5 md:px-6 pt-6 pb-8 lg:mt-[60px]">
          <h2 className="title text-2xl">Order Summary</h2>
          <ul className="mt-6 space-y-5">
            {items.map(({ product, quantity, variant }) => (
              <li key={`${product.productID}-${variant ?? ""}`} className="flex gap-4 items-center">
                <Image src={product.imageUrl} alt={product.name} width={60} height={60} className="w-[60px] h-[60px] object-cover rounded-lg" />
                <div className="flex-1">
                  <p className="font-serif italic font-semibold text-sm">{product.name}</p>
                  <p className="font-serif text-[11px]">
                    {variant ? `${variant} ${product.options?.label ?? ""}` : "Standard"} · x{quantity}
                  </p>
                </div>
                <span className="heading-italic text-base">${(unitPrice(product, variant) * quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-8 space-y-2 font-serif text-sm">
            <Row label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
            {discount > 0 && <Row label="Discount" value={`-$${discount.toFixed(2)}`} />}
            <Row label="Shipping" value={shipping ? `$${shipping.toFixed(2)}` : "Free (pickup)"} />
            <Row label="Estimated Tax" value={`$${tax.toFixed(2)}`} />
          </dl>

          <div className="border-t border-black/30 mt-6 pt-5 flex justify-between items-center">
            <span className="title text-lg">Total</span>
            <span className="heading-italic text-[28px]">${total.toFixed(2)}</span>
          </div>

          <div className="mt-6">
            <PromoCodeInput />
          </div>

          {serverError && <p className="text-sm text-red-700 mt-4 font-serif">{serverError}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="disabled:opacity-60 mt-6 w-full h-14 bg-black text-white btn-label text-sm flex items-center justify-center gap-2 hover:bg-choco transition-colors"
          >
            {submitting ? "Placing order…" : (
              <>
                Place order <PiArrowRight />
              </>
            )}
          </button>
          {Object.keys(errors).length > 0 && (
            <p className="text-xs text-red-700 mt-2 font-serif">Please fix the highlighted fields.</p>
          )}
        </aside>
      </form>

      <Footer />
    </>
  );
}

function SectionTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`title text-lg md:text-2xl border-b-[3px] border-choco pb-2 mb-5 ${className}`}>{children}</h2>;
}

function Field({
  label,
  error,
  ...props
}: { label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="font-serif italic text-base">{label}</span>
      <input
        {...props}
        className={`mt-2 w-full h-10 bg-cream-dark border px-4 font-serif text-sm outline-none focus:border-black ${
          error ? "border-red-700" : "border-black/20"
        }`}
      />
      {error && <span className="text-xs text-red-700 font-serif">{error}</span>}
    </label>
  );
}

function MethodCard({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`w-full sm:w-[290px] h-[133px] px-2 text-center border flex flex-col items-center justify-center transition-colors ${
        active ? "border-black border-2 bg-cream-dark" : "border-black/60"
      }`}
    >
      {children}
    </button>
  );
}

function WalletOption({
  label,
  active,
  onClick,
  badge,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  badge: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`w-full h-[63px] border flex items-center justify-between px-4 md:px-6 ${
        active ? "border-black border-2 bg-cream-dark" : "border-black/60"
      }`}
    >
      <span className="btn-label text-base">{label}</span>
      <span className="bg-white rounded px-3 py-2 text-sm min-w-[84px] text-center">{badge}</span>
    </button>
  );
}

function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`bg-white rounded px-2 h-7 flex items-center text-xs ${className}`}>{children}</span>;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="italic">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
