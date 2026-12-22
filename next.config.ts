import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Avatares do GitHub exibidos no cabeçalho dos slides.
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }],
  },
};

export default nextConfig;
