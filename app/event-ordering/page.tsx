import type { Metadata } from "next";
import InfoPage from "@/app/components/InfoPage";

export const metadata: Metadata = { title: "Event Ordering | LÄYRD" };

export default function EventOrderingPage() {
  return (
    <InfoPage title="EVENT ORDERING">
      <p className="heading-italic text-3xl">Planning a party, wedding or office event?</p>
      <p>
        We make custom cake-in-a-can and espresso orders for events of every size. Mix and match flavours, choose your
        sizes, and we&apos;ll have everything layered fresh for your date.
      </p>
      <p>
        Email us at <a href="mailto:events@layrd.ca" className="underline">events@layrd.ca</a> with your event date,
        number of guests and favourite flavours, and our team will get back to you within 24 hours.
      </p>
    </InfoPage>
  );
}
