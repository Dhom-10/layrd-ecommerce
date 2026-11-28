import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Account | LÄYRD" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
