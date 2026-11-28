import Link from "next/link";
import Header from "./Header";
import Footer from "./footer";
import PageBanner from "./PageBanner";

/** Simple content page used for About, Event Ordering, Privacy and Contact. */
export default function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <PageBanner title={title} />
      <main className="flex-1 px-[113px] py-[80px]">
        <div className="max-w-[760px] font-serif text-lg leading-[1.6] space-y-5">{children}</div>
        <Link
          href="/products"
          className="mt-12 w-[350px] h-10 bg-black text-cream btn-label text-base flex items-center justify-center hover:bg-choco transition-colors"
        >
          Explore our treats
        </Link>
      </main>
      <Footer />
    </>
  );
}
