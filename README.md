# 美人林景点网站

面向新潟县十日町市松之山「美人林」的日语多页景点网站。项目为纯静态 Astro 站点，通过 Cloudflare Workers Static Assets 部署；无数据库、无登录、无 CMS。

## 已实现

- 10 个可索引页面：首页、景点指南、交通/停车、周边美食、周边景点、行程清单、纪念卡、FAQ、图片/来源、隐私。
- 日语单语界面，雪国山毛榉林视觉风格，响应式布局。
- 真实美人林照片已下载至 `public/images/`，页面不依赖外部图片链接。
- Google 地图 iframe 已改为日本地区参数：`ja / jp`。
- GA4：`G-HXM22WWPKP`。
- TouristAttraction JSON-LD：名称、地址、坐标、开放时间、免费属性、第三方参考评分。
- FAQPage JSON-LD。
- 行程清单：localStorage 保存、删除、排序，不上传服务器。
- 纪念卡：相机 / 自拍 / 相册、1:1 / 明信片竖版 / 9:16、三种视觉风格、可编辑地点名/日期/文案、Canvas 本地合成并下载 PNG。
- `robots.txt`、`sitemap.xml`、OG、canonical、404、图片授权页、隐私页。
- Cloudflare Worker 资产部署配置：`wrangler.jsonc`。

## 锁定版本

```text
Astro                 7.1.6
Tailwind CSS          4.3.3
@tailwindcss/vite     4.3.3
TypeScript            6.0.3
@astrojs/check        0.9.10
Wrangler              4.113.0
pnpm                  11.18.0
Node.js               >=22.12.0
```

TypeScript 选择 Astro 当前依赖链明确兼容的 6.0.3，而不是盲目追随更高主版本。所有 package.json 依赖均为精确版本，不使用 `latest`、`*`、`^` 或 `~`。

## 本地开发

```bash
corepack enable
corepack prepare pnpm@11.18.0 --activate
pnpm install
pnpm check
pnpm dev
```

## 构建

```bash
pnpm build
pnpm preview
```

静态产物位于 `dist/`。

## 部署到 Cloudflare Worker

1. 登录 Cloudflare：

```bash
pnpm wrangler login
```

2. 设置正式域名，避免 canonical 使用默认占位地址：

```bash
PUBLIC_SITE_URL=https://你的域名.example pnpm build
```

3. 部署 Worker Static Assets：

```bash
pnpm wrangler deploy
```

也可以执行：

```bash
PUBLIC_SITE_URL=https://你的域名.example pnpm deploy
```

Cloudflare Dashboard 中为 `bijinbayashi-guide` Worker 绑定自定义域名即可。该站是纯静态输出，因此不需要 `@astrojs/cloudflare` 运行时适配器。

## 内容维护

- 景点基本数据与 FAQ：`src/data/site.ts`
- 页面：`src/pages/`
- 全局样式：`src/styles/global.css`
- GA4：`src/layouts/BaseLayout.astro`
- Worker 配置：`wrangler.jsonc`
- 本地图片：`public/images/`

## 数据与隐私

- 行程清单键：`bijinbayashi-itinerary-v1`
- 行程数据仅写入当前浏览器 localStorage。
- 纪念卡照片只通过浏览器 File API 与 Canvas 读取、合成；没有上传接口。
- GA4 与嵌入式 Google 地图会按各自服务规则产生网络请求，隐私页已明确说明。

## 信息与照片来源

景点资料优先采用十日町市观光协会、新潟县观光信息、森の学校「キョロロ」、大地の芸術祭相关官方页面。第三方参考评分在页面中标明来源与确认时间。

照片来自 Wikimedia Commons，项目内已做尺寸优化；作者、原文件和 Creative Commons 授权见 `/credits/` 页面。图片授权不因本项目代码许可而改变。

## 代码许可

除第三方图片外，项目代码按 MIT License 使用。
