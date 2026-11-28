import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product photos uploaded from the admin live in Supabase Storage
    remotePatterns: [new URL("https://isknpmkiecktdchfobhu.supabase.co/storage/v1/object/public/product-images/**")],
  },
};

export default nextConfig;
