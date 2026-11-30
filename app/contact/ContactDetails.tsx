"use client";

import { useStoreSettings } from "@/lib/useStoreSettings";

/** Address and e-mail come from Admin → Settings so they stay in one place. */
export default function ContactDetails() {
  const s = useStoreSettings();
  return (
    <>
      <p>
        <span className="heading-italic text-2xl block">Location</span>
        {s.pickup_address} — pickup available daily.
      </p>
      <p>
        <span className="heading-italic text-2xl block">Email</span>
        <a href={`mailto:${s.contact_email}`} className="underline">{s.contact_email}</a>
      </p>
    </>
  );
}
