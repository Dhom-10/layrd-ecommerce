import type { Metadata } from "next";
import InfoPage from "@/app/components/InfoPage";

export const metadata: Metadata = { title: "Privacy Policy | LÄYRD" };

export default function PrivacyPage() {
  return (
    <InfoPage title="PRIVACY POLICY">
      <p>
        We only collect the information we need to process your order: your name, contact details and delivery
        address. We never sell your personal information.
      </p>
      <p>
        Payments are handled by our payment partners. LÄYRD does not store your full card details. Contact us at{" "}
        <a href="mailto:hello@layrd.ca" className="underline">hello@layrd.ca</a> with any privacy questions.
      </p>
    </InfoPage>
  );
}
