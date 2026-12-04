import { writeFile } from "node:fs/promises";
import { defineUserConfig } from "vuepress";
import { viteBundler } from "@vuepress/bundler-vite";
import theme from "./theme.js";
import { localSeoPlugin } from "./local-seo.js";

const buildVersion = Date.now();

export default defineUserConfig({
  bundler: viteBundler(),
  base: "/",

  locales: {
    '/en/': {
      lang: 'en-US',
      title: 'SamWaf Web Application Firewall',
      description: 'Web Application Firewall'

    },
    '/': {
      lang: 'zh-CN',
      title: 'SamWaf 网站防火墙',
      description: 'SamWaf 网站防火墙',

    },
  },

  theme,
  plugins: [
    localSeoPlugin(),
    {
      name: "samwaf-build-version",
      define: (app) => ({ __DOCS_BUILD_VERSION__: app.env.isBuild ? buildVersion : 0 }),
      onGenerated: (app) => writeFile(
        app.dir.dest("build-version.json"),
        JSON.stringify({ version: buildVersion }),
      ),
    },
  ],

  // Enable it with pwa
  // shouldPrefetch: false,
});
