import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  CircleHelp,
  Download,
  Orbit,
  Toolbox,
} from 'lucide-react'

import { tools } from '../../shared/tools'
import illustration from '../assets/classroom.webp'
import { DialogButton, DownloadLink, ThemeButton } from '../components/Controls'
import { ToolIcon } from '../components/ToolIcon'

const words =
  typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh-CN', { granularity: 'word' }) : null

function wrapIntro(intro: string) {
  if (!words) return intro
  return Array.from(words.segment(intro), ({ segment, index }) =>
    segment.length > 1 ? (
      <span className="whitespace-nowrap" key={index}>
        {segment}
      </span>
    ) : (
      segment
    ),
  )
}

export function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <nav className="site-nav" aria-label="主导航">
        <ThemeButton />
        <div className="nav-set">
          <a href="/" className="nav-control" aria-current="page">
            <Toolbox size={16} />
            工具箱
          </a>
          <a
            href="https://major-star.leaf.place/"
            className="nav-control"
            target="_blank"
            rel="noopener noreferrer"
            title="专业星云（独立网站）"
          >
            <Orbit size={16} />
            专业星云
            <ArrowUpRight size={13} />
          </a>
          <a
            href="https://github.com/LeafYeeXYZ/xinlike-skills"
            className="nav-control"
            target="_blank"
            rel="noopener noreferrer"
            title="心理课 Skills"
          >
            <BookOpenText size={16} />
            Skills
            <ArrowUpRight size={13} />
          </a>
        </div>
        <a
          className="nav-control square"
          href="https://github.com/LeafYeeXYZ/xinlike-tools"
          aria-label="GitHub 源码"
          title="GitHub 源码"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
            <path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656" />
          </svg>
        </a>
      </nav>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-14 sm:px-8 sm:pt-9">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-2 gap-y-3 sm:mb-7">
          <h1 className="text-[clamp(1.6rem,5vw,3rem)] leading-tight tracking-tight">
            心理课工具箱
          </h1>
          <DialogButton
            className="text-link text-sm"
            title="怎么离线使用"
            label={
              <>
                <CircleHelp size={16} />
                离线使用
              </>
            }
          >
            <div className="space-y-3">
              <p>
                点工具右侧的 <Download className="inline" size={17} aria-label="下载图标" />
                ，或进入工具后点“离线下载”。每次下载一个独立的 HTML 文件。
              </p>
              <p>将文件拷贝到教室电脑，用浏览器打开即可。无需安装或联网，也可以直接投屏。</p>
              <p>下载的是空白工具，不含当前课堂的记录。重新载入会清空本次活动。</p>
            </div>
          </DialogButton>
        </div>
        <img
          className="bd w-full object-cover object-[50%_60%] max-sm:aspect-[2.15] sm:aspect-[3.95]"
          alt="阳光洒进教室，小森举起两张心情卡和小猫打招呼"
          src={illustration}
          width="2172"
          height="724"
          fetchPriority="high"
        />
        <ul className="mt-3 grid gap-x-12 md:mt-5 md:grid-cols-2">
          {tools.map((tool) => (
            <li className="tool-row group flex min-w-0 items-center gap-1" key={tool.id}>
              <a
                href={`/tools/${tool.id}`}
                className="flex min-w-0 flex-1 items-center gap-3 py-5 sm:gap-4 sm:py-6"
              >
                <ToolIcon id={tool.id} />
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
                    {tool.name}
                    <ArrowRight size={17} className="open-arrow" aria-hidden="true" />
                  </h2>
                  <p className="subtle mt-1 max-w-[18em] text-sm leading-relaxed text-balance">
                    {wrapIntro(tool.intro)}
                  </p>
                </div>
              </a>
              <DownloadLink tool={tool} compact />
            </li>
          ))}
        </ul>
      </main>
      <footer className="bg-gray-100 p-4 text-center text-sm text-blue-950/80 dark:bg-slate-900 dark:text-blue-50/80">
        <a
          href="https://leaf.place/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          © 2026 小叶子 ↗
        </a>
      </footer>
    </div>
  )
}
