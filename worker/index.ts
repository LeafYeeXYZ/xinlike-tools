import { Hono } from 'hono'

import { findTool } from '../shared/tools'

const app = new Hono<{ Bindings: Env }>()

app.use('*', async (c, next) => {
  await next()
  const isDownload = c.res.headers.has('Content-Disposition')
  c.header('Cache-Control', isDownload ? 'no-store, no-transform' : 'no-store')
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin')
})

app.onError((_, c) => {
  console.error(JSON.stringify({ event: 'tool_response_error' }))
  return c.text('工具暂时不可用', 500)
})

app.get('/tools/:id', async (c) => {
  const tool = findTool(c.req.param('id'))
  if (!tool) return c.notFound()
  const page = await c.env.ASSETS.fetch(new URL('/', c.req.url))
  if (!page.ok) return c.text('页面暂时不可用', 502)
  const title = `${tool.name} · 心理课工具箱`
  const result = new HTMLRewriter()
    .on('title', {
      element: (tag) => {
        tag.setInnerContent(title)
      },
    })
    .on('meta[property="og:title"]', {
      element: (tag) => {
        tag.setAttribute('content', title)
      },
    })
    .on('meta[name="description"], meta[property="og:description"]', {
      element: (tag) => {
        tag.setAttribute('content', tool.intro)
      },
    })
    .transform(page)
  result.headers.delete('ETag')
  result.headers.delete('Last-Modified')
  return result
})

app.get('/download/:id', async (c) => {
  const tool = findTool(c.req.param('id'))
  if (!tool) return c.notFound()
  const file = await c.env.ASSETS.fetch(new URL(`/offline/${tool.id}`, c.req.url))
  if (!file.ok) return c.text('离线文件暂时不可用', 502)
  return new Response(file.body, {
    headers: {
      // 按附件传输，避免边缘服务把统计脚本注入离线 HTML
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${tool.id}.html"; filename*=UTF-8''${encodeURIComponent(tool.name)}.html`,
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    },
  })
})

app.notFound((c) =>
  c.req.method === 'GET' || c.req.method === 'HEAD'
    ? c.text('请求的资源不存在', 404)
    : c.text('请求方法不支持', 405, { Allow: 'GET, HEAD' }),
)

export default app
