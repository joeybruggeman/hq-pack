/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pages read the HQ files when they open, so the files must travel with the server code online.
  outputFileTracingIncludes: {
    "/": ["./hq/**/*", "./team/**/*", "./work/**/*", "./roles/**/*", "./data/**/*"],
    "/**": ["./hq/**/*", "./team/**/*", "./work/**/*", "./roles/**/*", "./data/**/*"],
  },
};
export default nextConfig;
