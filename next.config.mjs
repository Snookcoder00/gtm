/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: false,
  },
  transpilePackages: ["framer-motion", "lucide-react"],
};

export default nextConfig;
