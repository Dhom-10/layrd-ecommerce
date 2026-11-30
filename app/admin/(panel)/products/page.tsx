"use client";

import { use } from "react";
import ProductManager from "../ProductManager";

export default function AdminProductsPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { new: isNew } = use(searchParams);
  return <ProductManager mode="products" startOpen={isNew === "1"} key={isNew ?? "list"} />;
}
