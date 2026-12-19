import { ArrowLeft, BookOpen, Maximize, Minimize, RotateCcw } from 'lucide-react'
import { useEffect, useState, type ComponentType } from 'react'

import type { Tool } from '../../shared/tools'
import { DialogButton, DownloadLink, ThemeButton } from '../components/Controls'

function usePresentation() {
  const [presenting, setPresenting] = useState(false)
  useEffect(() => {
    const onFullscreenChange = () => setPresenting(Boolean(document.fullscreenElement))
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        !document.fullscreenElement &&
        !document.querySelector('dialog[open]')
      )
        setPresenting(false)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      document.removeEventListener('keydown', onKey)
    }
  }, [])
  function toggle() {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => setPresenting(false))
    } else {
      if (!presenting && document.fullscreenEnabled) {
        void document.documentElement.requestFullscreen().catch(() => setPresenting(true))
      }
      setPresenting(!presenting)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  return { presenting, toggle }
}

export function ToolPage({
  tool,
  Activity,
  offline = false,
}: {
  tool: Tool
  Activity: ComponentType
  offline?: boolean
}) {
  const [lesson, setLesson] = useState(0)
  const { presenting, toggle } = usePresentation()
  const fullLabel = presenting ? '退出全屏' : '全屏'
  return (
    <div className={presenting ? 'presentation' : ''}>
      <nav className="site-nav" aria-label="工具操作">
        <ThemeButton />
        <div className="nav-set">
          {!offline && !presenting && (
            <a href="/" className="nav-control">
              <ArrowLeft size={16} />
              <span>工具箱</span>
            </a>
          )}
          <DialogButton
            title={`${tool.name}怎么玩`}
            label={
              <>
                <BookOpen size={16} />
                玩法
              </>
            }
          >
            <ol className="list-decimal space-y-3 pl-6">
              {tool.guide.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </DialogButton>
          {!offline && !presenting && <DownloadLink tool={tool} />}
          <DialogButton
            title="重新开始"
            label={
              <>
                <RotateCcw size={16} />
                <span className="max-sm:sr-only">重置</span>
              </>
            }
            action={{ name: '重新开始', run: () => setLesson((n) => n + 1) }}
          >
            本次活动的内容和记录都会清空，确定重新开始吗？
          </DialogButton>
        </div>
        <button
          className="nav-control square"
          onClick={toggle}
          aria-label={fullLabel}
          title={fullLabel}
          type="button"
        >
          {presenting ? <Minimize size={17} /> : <Maximize size={17} />}
        </button>
      </nav>
      <main className="tool-main">
        <h1 className="tool-heading">
          {tool.name}
          <span aria-hidden="true">_</span>
          {offline && !presenting && (
            <small className="subtle ml-3 align-middle text-sm font-normal">离线版</small>
          )}
        </h1>
        <Activity key={lesson} />
      </main>
    </div>
  )
}
