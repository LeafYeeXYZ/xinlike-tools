import {
  ArrowRight,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Cloudy,
  Sun,
} from 'lucide-react'
import { useState } from 'react'

const weather = [
  {
    name: '晴天',
    icon: Sun,
    sky: '#c1e6ff',
    tint: '#ffe58a',
    question: '今天的哪一刻，让你想起了阳光？',
  },
  {
    name: '多云',
    icon: CloudSun,
    sky: '#d4e6ff',
    tint: '#fff3ce',
    question: '如果阳光和云朵各代表一种感受，你会怎样给它们取名？',
  },
  {
    name: '阴天',
    icon: Cloudy,
    sky: '#d6dfec',
    tint: '#f7fbff',
    question: '这片云是刚飘来的，还是已经停留了一阵子？',
  },
  {
    name: '雨天',
    icon: CloudRain,
    sky: '#afcdea',
    tint: '#deedff',
    question: '如果有人为你撑伞，你希望对方怎样陪着你？',
  },
  {
    name: '雷雨',
    icon: CloudLightning,
    sky: '#c7c8f1',
    tint: '#ecebff',
    question: '当雷声响起时，你想给自己留一点怎样的空间？',
  },
  {
    name: '有雾',
    icon: CloudFog,
    sky: '#cde3e3',
    tint: '#efffff',
    question: '雾里还有什么是你能看清、愿意靠近的？',
  },
]

export default function Weather() {
  const [selected, setSelected] = useState(0)
  const [strength, setStrength] = useState(5)
  const [index, setIndex] = useState(0)
  const { icon: Icon, sky, tint, name, question } = weather[selected]
  const prompts = [
    question,
    '这种天气和你身体里的哪些感觉相似？',
    '如果这种天气会说话，它想告诉你什么？',
    '最近有什么事让这片天空发生了变化？',
    '现在，你希望别人怎样回应你？',
    '接下来，你愿意为自己做一件什么小事？',
  ]
  return (
    <section>
      <h2 className="mb-5 text-center text-xl sm:text-2xl">
        如果心情是一种天气，你的天空是什么样的？
      </h2>
      <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {weather.map(({ name: option, icon: SymbolIcon }, i) => (
          <button
            type="button"
            className="button gap-1! px-1! sm:gap-2!"
            key={option}
            aria-pressed={selected === i}
            onClick={() => {
              setSelected(i)
              setIndex(0)
            }}
          >
            <SymbolIcon size={20} />
            {option}
          </button>
        ))}
      </div>
      <div className="bd overflow-hidden">
        <div
          className="relative isolate flex min-h-[17rem] flex-col items-center justify-center gap-5 overflow-hidden px-5 py-9 text-blue-950 sm:min-h-[21rem]"
          style={{ background: `linear-gradient(165deg,${sky},${tint})` }}
        >
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 w-full"
            viewBox="0 0 1000 178"
          >
            <path
              fill="#fff"
              opacity=".54"
              d="M0 60q60-46 110 14q66-22 89 26q35-12 90 29H0zm1000 0q-54-22-81 18q-85-15-91 40q-50-12-114 26h286Z"
            />
            <path
              fill="#527b9a"
              opacity=".17"
              d="M0 95Q120 96 250 133T580 164Q820 158 1000 90v88H0Z"
            />
            <path
              fill="#4e9492"
              opacity=".24"
              d="M0 120Q210 185 410 160Q580 130 820 153Q915 160 1000 130v48H0Z"
            />
          </svg>
          <Icon aria-hidden="true" size={88} fill={tint} strokeWidth={1.35} />
          <p
            className="text-center text-2xl leading-relaxed font-bold text-balance sm:text-3xl"
            aria-live="polite"
          >
            {prompts[index]}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5 p-5 sm:justify-between sm:p-7">
          <label className="flex w-full flex-col gap-2 sm:w-1/2">
            {name} · 感受强度 {strength} / 10
            <input
              className="h-7 w-full accent-blue-700 dark:accent-blue-300"
              type="range"
              min="0"
              max="10"
              value={strength}
              onChange={(e) => setStrength(e.target.valueAsNumber)}
            />
          </label>
          <button
            type="button"
            className="button primary"
            onClick={() => setIndex((index + 1) % prompts.length)}
          >
            换个问题
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <p className="subtle minor mt-5 text-center">天气没有标准答案。可以分享，也可以放在心里。</p>
    </section>
  )
}
