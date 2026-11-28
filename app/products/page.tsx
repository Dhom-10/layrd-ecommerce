import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import type { Metadata } from "next";
import Catalog from "./Catalog";

export const metadata: Metadata = { title: "Our Treats | LÄYRD" };

export default async function ProductCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { category, q } = await searchParams;
  const initialCategory = typeof category === "string" ? category : undefined;
  const query = typeof q === "string" ? q : "";

  return (
    <>
      <Header />
      {/* key forces a fresh filter state when the nav changes the category */}
      <Catalog key={`${initialCategory ?? "all"}-${query}`} initialCategory={initialCategory} query={query} />
      <Footer />
    </>
  );
}
