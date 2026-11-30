import type { Metadata } from "next";
import InfoPage from "@/app/components/InfoPage";
import ContactDetails from "./ContactDetails";

export const metadata: Metadata = { title: "Contact Us | LÄYRD" };

export default function ContactPage() {
  return (
    <InfoPage title="CONTACT US">
      <ContactDetails />
    </InfoPage>
  );
}
