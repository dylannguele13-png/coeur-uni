import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/coeur-uni-mobile.apk",
        destination:
          "https://github.com/dylannguele13-png/coeur-uni/releases/download/mobile-v1.0.1/coeur-uni-mobile.apk",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
