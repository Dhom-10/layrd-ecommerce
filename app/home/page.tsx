import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PiJar, PiCherries, PiCoffeeBean, PiInstagramLogo } from "react-icons/pi";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import LiveChatButton from "@/app/components/LiveChatButton";
import { products } from "@/lib/data";

const brandValues = [
  {
    icon: PiJar,
    title: "Premium Cake-In-A-Can",
    description:
      "A refined twist on classic deserts. Beautifully layered and sealed. Ready to enjoy anywhere. Each can delivers a premium, spoon-ready experience from the very first bite.",
  },
  {
    icon: PiCherries,
    title: "Simple & Fresh Ingredients",
    description:
      "Real, recognizable, and fresh ingredients that bring richness and elegance into every bite. Each element carefully selected for purity and taste.",
  },
  {
    icon: PiCoffeeBean,
    title: "Espresso Elevated",
    description:
      "Freshly ground beans, perfectly measured and tamped. Sealed to preserve purity, and extracted into a shot.",
  },
];

const instagramImages = ["/images/Lotus cheesecake.jpg", "/images/classic bundle.jpg", "/images/Kinder bueno.jpg"];

export const metadata: Metadata = { title: "Espresso Shots & Cake-in-a-Can | LÄYRD" };

export default function Home() {
  // Same order as the Figma design: Oreo, Single Espresso, Strawberry Matcha
  const featured = [3, 2, 1].map((id) => products.find((p) => p.productID === id)!).filter(Boolean);

  return (
    <>
      <Header />

      <main>
        {/* Hero */}
        <section className="relative w-full h-[520px] md:h-[637px] overflow-hidden">
          <Image
            src="/images/fruit salad.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_70%]"
          />
          <div className="absolute inset-0 bg-black/45" />
          <div className="relative z-10 h-full flex flex-col items-center justify-center md:justify-start md:pt-[86px] px-5 text-center text-white">
            <h2 className="font-sans font-semibold text-[32px] md:text-5xl lg:text-[64px] leading-[1.1] tracking-[0.11em]">
              ESPRESSO SHOTS &amp;
              <br />
              CAKE-IN-A-CAN
            </h2>
            <p className="font-sans font-semibold text-xl md:text-3xl lg:text-[40px] tracking-[0.15em] text-cookie mt-4 md:mt-5">
              MADE FRESH. KEPT SIMPLE.
            </p>
            <p className="font-serif text-sm md:text-base leading-[1.4] max-w-[665px] mt-5 md:mt-6">
              Discover a new standard of premium cakes crafted with fresh and simple ingredients. Delivered in our
              signature cans.
            </p>
            <Link
              href="/products"
              className="mt-8 w-full max-w-[350px] h-11 md:h-10 bg-choco flex items-center justify-center font-serif italic text-lg hover:bg-black transition-colors"
            >
              Explore our catalogue
            </Link>
          </div>
        </section>

        {/* Featured collection */}
        <section className="bg-cream py-14 md:py-[85px]">
          <div className="max-w-[1218px] mx-auto px-5">
            <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-baseline">
              <h2 className="title text-2xl md:text-4xl text-ink">
                OUR <span className="text-black">FEATURED</span> COLLECTION
              </h2>
              <Link href="/products" className="heading-italic text-lg md:text-2xl underline text-ink">
                View all products
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-[84px] mt-8 md:mt-[45px]">
              {featured.map((product) => (
                <div key={product.productID} className="max-w-[350px] w-full mx-auto">
                  <Link href={`/products/${product.productID}`} className="relative block aspect-square overflow-hidden">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 350px"
                      className="object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                  <h3 className="font-serif italic font-semibold text-xl tracking-[-0.02em] mt-6">{product.name}</h3>
                  <p className="font-serif text-base leading-[1.4] mt-1 min-h-[45px]">{product.description}</p>
                  <Link
                    href={`/products/${product.productID}`}
                    className="mt-6 h-11 md:h-10 bg-black text-cream btn-label text-lg md:text-xl flex items-center justify-center hover:bg-choco transition-colors"
                  >
                    Order now
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Premium. Simple. Elevated */}
        <section className="bg-black text-white py-14 md:py-[85px]">
          <div className="max-w-[1230px] mx-auto px-5 flex flex-col lg:flex-row gap-12 justify-between items-center">
            <div className="w-full lg:w-[620px]">
              <h2 className="title text-2xl md:text-4xl text-cookie">PREMIUM. SIMPLE. ELEVATED</h2>
              <ul className="mt-10 md:mt-12 space-y-8 md:space-y-10">
                {brandValues.map(({ icon: Icon, title, description }) => (
                  <li key={title} className="flex gap-5 md:gap-10">
                    <Icon className="text-cookie text-5xl md:text-[64px] shrink-0" aria-hidden="true" />
                    <div>
                      <h3 className="heading-italic text-xl md:text-2xl">{title}</h3>
                      <p className="font-serif text-sm md:text-base leading-[1.4] mt-1 max-w-[514px]">{description}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link
                href="/about"
                className="mt-10 md:mt-12 md:ml-[105px] w-full max-w-[352px] h-11 md:h-10 bg-choco btn-label text-lg md:text-xl flex items-center justify-center hover:bg-cookie transition-colors"
              >
                Our Story
              </Link>
            </div>
            <div className="relative w-full max-w-[427px] aspect-[427/467] overflow-hidden">
              <Image
                src="/images/fruit salad.jpg"
                alt="Fruit salad cake-in-a-can"
                fill
                sizes="(max-width: 1024px) 100vw, 427px"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Instagram */}
        <section className="bg-cream pt-14 md:pt-[80px]">
          <Link
            href="https://instagram.com/l.a.y.r.d"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-4 md:gap-6 px-5 text-center font-sans font-semibold text-lg md:text-2xl lg:text-[35px] tracking-[0.15em] uppercase"
          >
            <PiInstagramLogo className="text-4xl md:text-[57px] shrink-0" aria-hidden="true" />
            Follow us on our Instagram for more announcements !
          </Link>

          <div className="bg-black h-4 md:h-[26px] mt-8 md:mt-[45px]" />
          <div className="grid grid-cols-3 gap-3 md:gap-[71px] max-w-[1168px] mx-auto px-3 md:px-5 py-6 md:py-[45px]">
            {instagramImages.map((src) => (
              <div key={src} className="relative aspect-square overflow-hidden">
                <Image src={src} alt="LÄYRD on Instagram" fill sizes="(max-width: 768px) 33vw, 342px" className="object-cover" />
              </div>
            ))}
          </div>
          <div className="bg-black h-4 md:h-[26px]" />

          <p className="title text-xl md:text-[32px] text-choco text-center py-10 md:py-[48px] px-5">
            Share your moments with #LAYRD
          </p>
        </section>
      </main>

      <Footer />
      <LiveChatButton />
    </>
  );
}
