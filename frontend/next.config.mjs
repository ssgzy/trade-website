/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 生产容器化：standalone 输出自带精简 server.js + 最小 node_modules（体积小、好打镜像）
  output: "standalone",
};

export default nextConfig;
