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
    <section className="bg-black text-cream min-h-[90px] md:h-[147px] flex items-center py-5 md:py-0">
      <div className="w-full px-5 md:px-12 lg:px-[113px] flex flex-wrap gap-4 justify-between items-center">
        <h1 className="title text-xl md:text-4xl">
          {parent && (
            <>
              <Link href={parent.href} className="underline underline-offset-4">
                {parent.label}
              </Link>
              <span className="mx-2 md:mx-4">&gt;</span>
            </>
          )}
          {title}
        </h1>
        {right}
      </div>
    </section>
  );
}
