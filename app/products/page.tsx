import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import Catalog from "./Catalog";

export default async function ProductCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { category } = await searchParams;
  const initialCategory = typeof category === "string" ? category : undefined;

  return (
    <>
      <Header />
      {/* key forces a fresh filter state when the nav changes the category */}
      <Catalog key={initialCategory ?? "all"} initialCategory={initialCategory} />
      <Footer />
    </>
  );
}
