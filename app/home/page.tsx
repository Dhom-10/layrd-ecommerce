import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PiJar, PiCherries, PiCoffeeBean, PiInstagramLogo, PiArrowRight, PiCaretDown } from "react-icons/pi";
import Header from "@/app/components/Header";
import Footer from "@/app/components/footer";
import FeaturedProducts from "./FeaturedProducts";
import Reveal from "@/app/components/Reveal";

const brandValues = [
  {
    icon: PiJar,
    title: "Premium Cake-In-A-Can",
    description:
      "A refined twist on classic desserts. Beautifully layered and sealed. Ready to enjoy anywhere. Each can delivers a premium, spoon-ready experience from the very first bite.",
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

const instagramImages = ["/images/instagram-1.jpg", "/images/instagram-2.jpg", "/images/instagram-3.jpg"];

export const metadata: Metadata = { title: "Espresso Shots & Cake-in-a-Can | LÄYRD" };

export default function Home() {

  return (
    <>
      <Header />

      <main>
        {/* Hero */}
        <section className="relative w-full h-[520px] md:h-[637px] overflow-hidden">
          <Image
            src="/images/classic-bundle.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_60%] store-zoom"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/65" />
          {/* extra shade behind the text so it stays readable over the jar labels */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_50%_45%,rgba(0,0,0,0.55),transparent)]" />
          <div className="relative z-10 h-full flex flex-col items-center justify-center md:justify-start md:pt-[86px] px-5 text-center text-white">
            <h2 className="store-rise font-sans font-semibold text-[32px] md:text-5xl lg:text-[64px] leading-[1.1] tracking-[0.11em]">
              ESPRESSO SHOTS &amp;
              <br />
              CAKE-IN-A-CAN
            </h2>
            <p className="store-rise [animation-delay:150ms] font-sans font-semibold text-xl md:text-3xl lg:text-[40px] tracking-[0.15em] text-cookie mt-4 md:mt-5">
              MADE FRESH. KEPT SIMPLE.
            </p>
            <p className="store-rise [animation-delay:300ms] font-serif text-sm md:text-base leading-[1.4] max-w-[665px] mt-5 md:mt-6">
              Discover a new standard of premium cakes crafted with fresh and simple ingredients. Delivered in our
              signature cans.
            </p>
            <div className="store-rise [animation-delay:450ms] mt-8 w-full max-w-[350px] flex flex-col gap-3">
              <Link
                href="/products"
                className="group h-11 md:h-10 bg-choco flex items-center justify-center gap-2 font-serif italic text-lg hover:bg-black transition-colors"
              >
                Explore our catalogue <PiArrowRight className="text-base transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />
              </Link>
              <Link
                href="/products?category=Bundles"
                className="h-11 md:h-10 border border-cream/70 flex items-center justify-center font-serif italic text-lg hover:bg-cream hover:text-black transition-colors"
              >
                Shop bundles
              </Link>
            </div>
          </div>
          <a href="#featured" className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-cream/80 hover:text-cookie text-3xl store-bob" aria-label="Scroll to featured collection">
            <PiCaretDown />
          </a>
        </section>

        {/* Featured collection */}
        <section id="featured" className="bg-cream py-14 md:py-[85px] scroll-mt-20">
          <div className="max-w-[1218px] mx-auto px-5">
            <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-baseline">
              <h2 className="title text-2xl md:text-4xl text-ink">
                OUR <span className="text-black">FEATURED</span> COLLECTION
              </h2>
              <Link href="/products" className="group inline-flex items-center gap-2 heading-italic text-lg md:text-2xl underline underline-offset-4 text-ink hover:text-choco transition-colors">
                View all products <PiArrowRight className="text-base transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />
              </Link>
            </div>

            <FeaturedProducts />
          </div>
        </section>

        {/* Premium. Simple. Elevated */}
        <section className="bg-black text-white py-14 md:py-[85px]">
          <div className="max-w-[1230px] mx-auto px-5 flex flex-col lg:flex-row gap-12 justify-between items-center">
            <Reveal className="w-full lg:w-[620px]">
              <h2 className="title text-2xl md:text-4xl text-cookie">PREMIUM. SIMPLE. ELEVATED</h2>
              <ul className="mt-10 md:mt-12 space-y-8 md:space-y-10">
                {brandValues.map(({ icon: Icon, title, description }) => (
                  <li key={title} className="group flex gap-5 md:gap-10">
                    <Icon className="text-cookie text-5xl md:text-[64px] shrink-0 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" aria-hidden="true" />
                    <div>
                      <h3 className="heading-italic text-xl md:text-2xl transition-colors group-hover:text-cookie">{title}</h3>
                      <p className="font-serif text-sm md:text-base leading-[1.4] mt-1 max-w-[514px]">{description}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link
                href="/about"
                className="group mt-10 md:mt-12 md:ml-[105px] w-full max-w-[352px] h-11 md:h-10 bg-choco btn-label text-lg md:text-xl flex items-center justify-center gap-2 hover:bg-cookie hover:text-black transition-colors"
              >
                Our Story <PiArrowRight className="text-base transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />
              </Link>
            </Reveal>
            <Reveal delay={150} className="group relative w-full max-w-[427px] aspect-[427/467] overflow-hidden">
              <Image
                src="/images/gift-stack.jpg"
                alt="LÄYRD cakes stacked as a gift"
                fill
                sizes="(max-width: 1024px) 100vw, 427px"
                className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
              />
              <span className="absolute inset-3 border border-cream/0 group-hover:border-cream/60 transition-colors duration-500" aria-hidden="true" />
            </Reveal>
          </div>
        </section>

        {/* Instagram */}
        <section className="bg-cream pt-14 md:pt-[80px]">
          <Link
            href="https://instagram.com/l.a.y.r.d"
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-center gap-4 md:gap-6 px-5 text-center font-sans font-semibold text-lg md:text-2xl lg:text-[35px] tracking-[0.15em] uppercase hover:text-choco transition-colors"
          >
            <PiInstagramLogo className="text-4xl md:text-[57px] shrink-0 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" aria-hidden="true" />
            Follow us on our Instagram for more announcements !
          </Link>

          <div className="bg-black h-4 md:h-[26px] mt-8 md:mt-[45px]" />
          <div className="grid grid-cols-3 gap-3 md:gap-[71px] max-w-[1168px] mx-auto px-3 md:px-5 py-6 md:py-[45px]">
            {instagramImages.map((src, i) => (
              <Reveal key={src} delay={i * 120}>
                <Link
                  href="https://instagram.com/l.a.y.r.d"
                  target="_blank"
                  rel="noreferrer"
                  className="group relative block aspect-square overflow-hidden"
                  aria-label="Open LÄYRD on Instagram"
                >
                  <Image src={src} alt="LÄYRD on Instagram" fill sizes="(max-width: 768px) 33vw, 342px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
                  <span className="absolute inset-0 bg-black/0 group-hover:bg-black/45 transition-colors duration-300 flex flex-col items-center justify-center gap-2 text-cream opacity-0 group-hover:opacity-100">
                    <PiInstagramLogo className="text-3xl md:text-5xl" aria-hidden="true" />
                    <span className="hidden md:block btn-label text-xs">@l.a.y.r.d</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="bg-black h-4 md:h-[26px]" />

          <p className="title text-xl md:text-[32px] text-choco text-center py-10 md:py-[48px] px-5">
            Share your moments with #LAYRD
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
}
