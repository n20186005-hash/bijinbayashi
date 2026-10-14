import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // 規範 URL を https://bijinbayashi.com/ に固定。PUBLIC_SITE_URL が未設定でも
  // canonical / OG / sitemap が正しく非 www・HTTPS で出力されるよう既定値を本ドメインにする。
  site: process.env.PUBLIC_SITE_URL ?? "https://bijinbayashi.com",
  output: "static",
  trailingSlash: "always",
  vite: {
    plugins: [tailwindcss()],
  },
});
