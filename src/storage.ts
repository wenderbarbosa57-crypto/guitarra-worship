// src/storage.ts
export interface DayProgress {
  data: string // YYYY-MM-DD
  feitos: Record<string, boolean>
}

const KEY = 'gw-progress'

function hoje(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

export function carregarProgresso(): DayProgress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { data: hoje(), feitos: {} }
    const parsed: DayProgress = JSON.parse(raw)
    if (parsed.data !== hoje()) {
      return { data: hoje(), feitos: {} }
    }
    return parsed
  } catch {
    return { data: hoje(), feitos: {} }
  }
}

export function salvarProgresso(p: DayProgress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    // ignora
  }
}

export function toggleItem(id: string): DayProgress {
  const atual = carregarProgresso()
  atual.feitos[id] = !atual.feitos[id]
  salvarProgresso(atual)
  return atual
}

export function marcarFeito(id: string): DayProgress {
  const atual = carregarProgresso()
  atual.feitos[id] = true
  salvarProgresso(atual)
  return atual
}
