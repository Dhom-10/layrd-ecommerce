import type { Metadata } from "next";
import InfoPage from "@/app/components/InfoPage";

export const metadata: Metadata = { title: "Contact Us | LÄYRD" };

export default function ContactPage() {
  return (
    <InfoPage title="CONTACT US">
      <p>
        <span className="heading-italic text-2xl block">Location</span>
        123 St. NE, Calgary, AB — pickup available daily.
      </p>
      <p>
        <span className="heading-italic text-2xl block">Email</span>
        <a href="mailto:hello@layrd.ca" className="underline">hello@layrd.ca</a>
      </p>
    </InfoPage>
  );
}
