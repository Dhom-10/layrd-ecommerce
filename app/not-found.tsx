import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center text-center px-5 py-24">
        <p className="title text-cookie text-lg">Error 404</p>
        <h1 className="font-sans font-bold text-4xl md:text-5xl tracking-[0.1em] mt-3">PAGE NOT FOUND</h1>
        <p className="font-serif mt-4 max-w-md">This page must have been eaten. Let&apos;s get you back to something sweet.</p>
        <Link
          href="/products"
          className="mt-10 w-full max-w-[350px] h-11 bg-black text-cream btn-label text-base flex items-center justify-center hover:bg-choco transition-colors"
        >
          Explore our treats
        </Link>
      </main>
      <Footer />
    </>
  );
}
