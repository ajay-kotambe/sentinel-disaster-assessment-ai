/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  // serverComponentsExternalPackages was renamed in Next 14 — use the stable key
  serverExternalPackages: ["axios", "form-data"],
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost" },
    ],
  },
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
