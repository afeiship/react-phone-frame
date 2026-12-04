import * as path from 'node:path';
import { defineConfig } from '@rspress/core';
import { pluginApiDocgen } from '@rspress/plugin-api-docgen';
import { pluginPreview } from '@rspress/plugin-preview';

const PKG_NAME = '@jswork/react-phone-frame';

export default defineConfig({
  root: path.join(__dirname, '__sites__'),
  title: 'react-phone-frame',
  lang: 'zh',
  // 部署到 Pages 项目页时把 DOC_BASE 设成 '/<repo-name>/'（对应 Rspress 的 base）
  base: process.env.DOC_BASE || '/',
  // 组件不自带样式副作用，文档站自己把样式挂进来
  globalStyles: path.join(__dirname, 'src/style.css'),
  builderConfig: {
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