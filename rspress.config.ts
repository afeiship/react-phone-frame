import * as path from 'node:path';
import { pluginTailwindcss } from '@rsbuild/plugin-tailwindcss';
import { defineConfig } from '@rspress/core';
import { pluginApiDocgen } from '@rspress/plugin-api-docgen';
import { pluginPreview } from '@rspress/plugin-preview';

const PKG_NAME = '@jswork/react-phone-frame';
// 部署到 Pages 项目页时把 DOC_BASE 设成 '/<repo-name>/'（对应 Rspress 的 base）
const BASE = process.env.DOC_BASE || '/';

export default defineConfig({
  root: path.join(__dirname, '__sites__'),
  title: 'react-phone-frame',
  lang: 'zh',
  base: BASE,
  // PWA：manifest / 图标都在 __sites__/public 下，会被原样拷到产物根目录；
  // 这里的 href 自己拼 BASE，因为 public 资源的路径不会自动带 base
  head: [
    ['link', { rel: 'manifest', href: `${BASE}manifest.webmanifest` }],
    ['link', { rel: 'icon', type: 'image/png', href: `${BASE}icon-192.png` }],
    ['link', { rel: 'apple-touch-icon', href: `${BASE}icon-192.png` }],
    ['meta', { name: 'theme-color', content: '#0b1020' }],
    ['meta', { name: 'mobile-web-app-capable', content: 'yes' }],
    // 老 iOS（<17.4）仍只认 apple- 前缀，保留一份
    ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }],
    ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }],
    ['meta', { name: 'apple-mobile-web-app-title', content: 'react-phone-frame' }],
  ],
  // 常驻组件：注册 SW + 挂新版本提示
  globalUIComponents: [path.join(__dirname, '__sites__/_pwa-update.tsx')],
  // 组件不自带样式副作用，文档站自己把样式挂进来
  globalStyles: path.join(__dirname, '__sites__', 'tailwind.css'),
  builderConfig: {
    // 避开常见的 3000/5173，文档站本地固定用 4321
    server: {
      port: 4321,
    },
    plugins: [pluginTailwindcss()],
    // 客户端代码拿不到 process.env，用 define 把 base / dev 标志注进去
    source: {
      define: {
        __DOC_BASE__: JSON.stringify(BASE),
        // Rspress CLI 在加载本配置前已设好 NODE_ENV（dev=development，其余=production）
        // 用注入常量代替 import.meta.env.DEV，避免 tsconfig 未设 module 时的 TS1343
        __DOC_DEV__: JSON.stringify(process.env.NODE_ENV === 'development'),
      },
    },
    resolve: {
      alias: {
        // 文档里的 demo 直接 import 包名，走源码，改完即时热更新
        [PKG_NAME]: path.join(__dirname, 'src'),
      },
    },
  },
  plugins: [
    pluginApiDocgen({
      entries: {
        PhoneFrame: './src/phone-frame.tsx',
      },
      apiParseTool: 'react-docgen-typescript',
    }),
    pluginPreview(),
  ],
});