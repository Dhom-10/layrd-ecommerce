import type { Metadata } from "next";
import { getProduct } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(Number(id));
  return product
    ? { title: `${product.name} | LÄYRD`, description: product.description }
    : { title: "Not found | LÄYRD" };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
