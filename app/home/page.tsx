import Link from "next/link";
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

export default function Home() {
  // Same order as the Figma design: Oreo, Single Espresso, Strawberry Matcha
  const featured = [3, 2, 1].map((id) => products.find((p) => p.productID === id)!).filter(Boolean);

  return (
    <>
      <Header />

      {/* Hero */}
      <section className="relative w-full h-[637px] overflow-hidden">
        <img
          src="/images/fruit salad.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-[center_70%]"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative z-10 h-full flex flex-col items-center pt-[86px] text-center text-white">
          <h2 className="font-sans font-semibold text-[64px] leading-[1.1] tracking-[0.11em]">
            ESPRESSO SHOTS &amp;
            <br />
            CAKE-IN-A-CAN
          </h2>
          <p className="font-sans font-semibold text-[40px] tracking-[0.15em] text-cookie mt-5">
            MADE FRESH. KEPT SIMPLE.
          </p>
          <p className="font-serif text-base leading-[1.4] max-w-[665px] mt-6">
            Discover a new standard of premium cakes crafted with fresh and simple ingredients. Delivered in our
            signature cans.
          </p>
          <Link
            href="/products"
            className="mt-8 w-[350px] h-10 bg-choco flex items-center justify-center font-serif italic text-lg hover:bg-black transition-colors"
          >
            Explore our catalogue
          </Link>
        </div>
      </section>

      {/* Featured collection */}
      <section className="bg-cream py-[85px]">
        <div className="max-w-[1218px] mx-auto px-4">
          <div className="flex justify-between items-baseline">
            <h2 className="title text-4xl text-ink">
              OUR <span className="text-black">FEATURED</span> COLLECTION
            </h2>
            <Link href="/products" className="heading-italic text-2xl underline text-ink">
              View all products
            </Link>
          </div>

          <div className="flex justify-between mt-[45px]">
            {featured.map((product) => (
              <div key={product.productID} className="w-[350px]">
                <Link href={`/products/${product.productID}`} className="block w-[350px] h-[350px] overflow-hidden">
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                </Link>
                <h3 className="font-serif italic font-semibold text-xl tracking-[-0.02em] mt-7">{product.name}</h3>
                <p className="font-serif text-base leading-[1.4] mt-1 min-h-[45px]">{product.description}</p>
                <Link
                  href={`/products/${product.productID}`}
                  className="mt-7 h-10 bg-black text-cream btn-label text-xl flex items-center justify-center hover:bg-choco transition-colors"
                >
                  Order now
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Premium. Simple. Elevated */}
      <section className="bg-black text-white py-[85px]">
        <div className="max-w-[1230px] mx-auto px-4 flex justify-between items-center">
          <div className="w-[620px]">
            <h2 className="title text-4xl text-cookie">PREMIUM. SIMPLE. ELEVATED</h2>
            <ul className="mt-12 space-y-10">
              {brandValues.map(({ icon: Icon, title, description }) => (
                <li key={title} className="flex gap-10">
                  <Icon className="text-cookie text-[64px] shrink-0" />
                  <div>
                    <h4 className="heading-italic text-2xl">{title}</h4>
                    <p className="font-serif text-base leading-[1.4] mt-1 max-w-[514px]">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link
              href="/about"
              className="mt-12 ml-[105px] w-[352px] h-10 bg-choco btn-label text-xl flex items-center justify-center hover:bg-cookie transition-colors"
            >
              Our Story
            </Link>
          </div>
          <div className="w-[427px] h-[467px] overflow-hidden">
            <img src="/images/fruit salad.jpg" alt="Fruit salad cake-in-a-can" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* Instagram */}
      <section className="bg-cream pt-[80px]">
        <Link
          href="https://instagram.com/l.a.y.r.d"
          className="flex items-center justify-center gap-6 font-sans font-semibold text-[35px] tracking-[0.15em] uppercase"
        >
          <PiInstagramLogo className="text-[57px]" />
          Follow us on our Instagram for more announcements !
        </Link>

        <div className="bg-black h-[26px] mt-[45px]" />
        <div className="flex justify-center gap-[71px] py-[45px]">
          {instagramImages.map((src) => (
            <div key={src} className="w-[342px] h-[342px] overflow-hidden">
              <img src={src} alt="LÄYRD on Instagram" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
        <div className="bg-black h-[26px]" />

        <p className="title text-[32px] text-choco text-center py-[48px]">Share your moments with #LAYRD</p>
      </section>

      <Footer />
      <LiveChatButton />
    </>
  );
}
