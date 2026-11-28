import Link from "next/link";
import { ReactNode } from "react";

/** Black title bar under the header (e.g. "OUR TREATS", "YOUR CART > CHECKOUT"). */
export default function PageBanner({
  title,
  parent,
  right,
}: {
  title?: string;
  parent?: { label: string; href: string };
  right?: ReactNode;
}) {
  return (
    <section className="bg-black text-cream h-[147px] flex items-center">
      <div className="w-full px-[113px] flex justify-between items-center">
        <h1 className="title text-4xl">
          {parent && (
            <>
              <Link href={parent.href} className="underline underline-offset-4">
                {parent.label}
              </Link>
              <span className="mx-4">&gt;</span>
            </>
          )}
          {title}
        </h1>
        {right}
      </div>
    </section>
  );
}
