import type { Metadata } from "next";
import InfoPage from "@/app/components/InfoPage";

export const metadata: Metadata = { title: "The Läyrd Story | LÄYRD" };

export default function AboutPage() {
  return (
    <InfoPage title="THE LÄYRD STORY">
      <p className="heading-italic text-3xl">Espresso shots &amp; cake-in-a-can. Made fresh. Kept simple.</p>
      <p>
        LÄYRD started with a simple idea: premium desserts should be easy to enjoy anywhere. Every can is layered by
        hand with real, recognizable ingredients and sealed fresh, so the first spoonful tastes as good as the last.
      </p>
      <p>
        Our espresso is held to the same standard. Freshly ground beans, perfectly measured and tamped, then sealed to
        preserve purity and extracted into a shot you can take on the go.
      </p>
    </InfoPage>
  );
}
