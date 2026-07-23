/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  transpilePackages: ["@mercatus/shared-types"],
};

export default nextConfig;
