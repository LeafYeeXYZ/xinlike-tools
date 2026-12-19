import { Download, Moon, Sun, X } from 'lucide-react'
import { useId, useRef, type ReactNode } from 'react'

import type { Tool } from '../../shared/tools'
import { toggleColorScheme, useDarkMode } from '../browser/useDarkMode'

export function ThemeButton() {
  const dark = useDarkMode()
  const label = dark ? '切换到浅色主题' : '切换到深色主题'
  return (
    <button
      type="button"
      className="nav-control square"
      aria-label={label}
      title={label}
      onClick={toggleColorScheme}
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )
}

export function DownloadLink({ tool, compact = false }: { tool: Tool; compact?: boolean }) {
  const label = `下载${tool.name}离线 HTML`
  return (
    <a
      className={compact ? 'download square' : 'nav-control'}
      href={`/download/${tool.id}`}
      aria-label={label}
      download={`${tool.name}.html`}
      title={label}
    >
      <Download size={compact ? 19 : 16} aria-hidden="true" />
      {!compact && (
        <span>
          离线<span className="max-sm:hidden">下载</span>
        </span>
      )}
    </a>
  )
}

export function DialogButton({
  label,
  title,
  children,
  className = 'nav-control',
  action,
}: {
  label: ReactNode
  title: string
  children: ReactNode
  className?: string
  action?: { name: string; run: () => void }
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  return (
    <>
      <button
        type="button"
        onClick={() => {
          dialog.current?.showModal()
        }}
        className={className}
        aria-haspopup="dialog"
        title={title}
      >
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={id}
        className="bg bd m-auto max-h-[85dvh] w-[min(32rem,92vw)] overflow-y-auto overscroll-contain p-5 text-left text-base leading-relaxed font-normal shadow-xl sm:p-7"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={id} className="text-xl font-bold">
            {title}
          </h2>
          <button
            type="button"
            className="square hover:bg-blue-50 dark:hover:bg-slate-800"
            aria-label="关闭"
            onClick={() => dialog.current?.close()}
          >
            <X size={21} />
          </button>
        </div>
        {children}
        {action && (
          <div className="mt-6 flex justify-end gap-3">
            <button className="button" type="button" onClick={() => dialog.current?.close()}>
              取消
            </button>
            <button
              className="button primary"
              type="button"
              onClick={() => {
                dialog.current?.close()
                action.run()
              }}
            >
              {action.name}
            </button>
          </div>
        )}
      </dialog>
    </>
  )
}
