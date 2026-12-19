import { shuffle } from './random.ts'

export function participants(names: string, count: number, useNames: boolean) {
  if (useNames)
    return names
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
  if (!Number.isInteger(count) || count < 1 || count > 300) return []
  return Array.from({ length: count }, (_, index) => `${index + 1}号`)
}

export function makeGroups(members: string[], count: number) {
  if (members.length < 2 || members.length > 300) throw new Error('人数应在 2 至 300 之间')
  if (!Number.isInteger(count) || count < 2 || count > members.length)
    throw new Error('组数应为不超过人数的整数，至少 2 组')
  if (new Set(members).size !== members.length) throw new Error('名单中有重复代号，请加上后缀区分')
  const groups = Array.from({ length: count }, (): string[] => [])
  shuffle(members).forEach((member, index) => groups[index % count].push(member))
  return groups
}
