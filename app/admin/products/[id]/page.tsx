"use client";

import { useParams } from "next/navigation";
import ProductEditor from "../../ProductEditor";

export default function EditProductsPage() {
  const { id } = useParams<{ id: string }>();
  return <ProductEditor id={Number(id)} kind="products" />;
}
