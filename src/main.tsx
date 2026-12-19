import type { ComponentType } from 'react'
import { createRoot } from 'react-dom/client'

import { findTool } from '../shared/tools'
import { Home } from './app/Home'
import { ToolPage } from './app/ToolPage'

import './styles/main.css'
import './styles/fonts.css'

const pages = import.meta.glob<{ default: ComponentType }>('./tools/*/index.tsx')
const root = createRoot(document.querySelector('#root') ?? document.body)
const tool = findTool(location.pathname.split('/')[2] ?? '')

if (tool) {
  document.title = `${tool.name} · 心理课工具箱`
  const load = pages[`./tools/${tool.id}/index.tsx`]
  void load()
    .then(({ default: Activity }) => {
      root.render(<ToolPage tool={tool} Activity={Activity} />)
    })
    .catch(() => {
      root.render(
        <main className="tool-main">
          加载失败，请刷新重试或
          <a href="/" className="underline">
            返回工具箱
          </a>
        </main>,
      )
    })
} else {
  root.render(<Home />)
}
