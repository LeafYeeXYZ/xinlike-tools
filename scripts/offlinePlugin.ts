import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { build, type Plugin } from 'vite'

import { findTool, tools, type Tool } from '../shared/tools'

const fileName = (tool: Tool) => `offline/${tool.id}.html`

async function inlineFonts(css: string) {
  const paths = new Set(Array.from(css.matchAll(/\/fonts\/[\w.-]+\.woff2/g), (match) => match[0]))
  for (const path of paths) {
    const font = await readFile(`public${path}`)
    css = css.replaceAll(path, `data:font/woff2;base64,${font.toString('base64')}`)
  }
  return css
}

// 每个文件只从自己的入口构建，不序列化浏览器状态，也不依赖 file: 下的跨文件模块加载
async function buildOffline(tool: Tool) {
  const entry = resolve('src/standalone.tsx')
  const output = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    mode: 'production',
    // 在开发服务器内单独构建时也必须使用 React 生产版 JSX 调用
    oxc: { jsx: { development: false } },
    define: {
      'process.env.NODE_ENV': '"production"',
      __TOOL__: JSON.stringify(tool),
    },
    resolve: { alias: { 'virtual:tool': resolve(`src/tools/${tool.id}/index.tsx`) } },
    plugins: [react(), tailwindcss()],
    build: {
      target: ['chrome124', 'edge124', 'firefox124', 'safari17.4', 'ios17.4'],
      write: false,
      lib: { entry, name: 'Xinlike', formats: ['iife'] },
      cssCodeSplit: false,
      minify: true,
    },
  })
  let js = ''
  let css = ''
  for (const bundle of Array.isArray(output) ? output : [output]) {
    if (!('output' in bundle)) throw new Error('离线构建不支持监听模式')
    for (const part of bundle.output) {
      if (
        part.type === 'chunk' &&
        part.isEntry &&
        !part.imports.length &&
        !part.dynamicImports.length
      ) {
        js = part.code
      } else if (part.type === 'asset' && part.fileName.endsWith('.css')) {
        css += part.source
      } else {
        throw new Error(`离线包出现额外依赖 ${part.fileName}`)
      }
    }
  }
  if (js.includes('.jsxDEV')) throw new Error('离线包误用了开发版 JSX')
  if (!css || !js) throw new Error(`${tool.name} 离线构建不完整`)
  css = await inlineFonts(css)
  if (/url\(\s*['"]?(?!data:)\/|@import\b/i.test(css)) throw new Error('离线样式仍引用外部文件')
  const licenses = await Promise.all(
    [
      'LICENSE',
      'public/fonts/OFL-Maple-Mono.txt',
      'public/fonts/OFL-Chill-Round-Gothic.txt',
      'public/NOTICE.txt',
    ].map((name) => readFile(name, 'utf8')),
  )
  return `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'">
<title>${tool.name} · 心理课工具箱</title>
<style>${css.replace(/<\/style/gi, '<\\/style')}</style>
</head><body><div id="root"></div>
<noscript>请启用 JavaScript 使用此工具</noscript>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script>
<template id="licenses">xinlike-tools | GPL-3.0 | https://github.com/LeafYeeXYZ/xinlike-tools
${licenses.join('\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</template>
</body></html>`
}

export function offlinePlugin(): Plugin {
  return {
    name: 'xinlike:offline',
    applyToEnvironment: (environment) => environment.name === 'client',
    async generateBundle() {
      for (const tool of tools) {
        this.emitFile({ type: 'asset', fileName: fileName(tool), source: await buildOffline(tool) })
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const tool = findTool(url.pathname.replace(/^\/(?:offline|download)\//, ''))
        if (!tool || !['GET', 'HEAD'].includes(req.method ?? '')) return next()
        void buildOffline(tool)
          .then((html) => {
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.setHeader(
              'Content-Disposition',
              `attachment; filename="${tool.id}.html"; filename*=UTF-8''${encodeURIComponent(tool.name)}.html`,
            )
            res.end(html)
          })
          .catch(next)
      })
    },
  }
}
